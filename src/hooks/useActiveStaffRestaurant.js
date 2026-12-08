import { useMemo } from "react";
import { useIsMutating, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import {
  buildLiveSyncQueryOptions,
  fetchStaffRestaurants,
  menuQueryKeys,
  STAFF_MENU_POLL_INTERVAL_MS,
} from "@/services/menu";

/**
 * Resolves the staff user's assigned restaurants and the currently selected restaurant
 * from the `?restaurant=` URL query parameter, backed by the shared TanStack Query cache.
 */
export function useActiveStaffRestaurant() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isMutating = useIsMutating() > 0;

  const restaurantsQuery = useQuery({
    queryKey: menuQueryKeys.staffRestaurants(),
    queryFn: ({ signal }) => fetchStaffRestaurants({ signal }),
    ...buildLiveSyncQueryOptions(STAFF_MENU_POLL_INTERVAL_MS, { paused: isMutating }),
  });

  const restaurants = useMemo(() => restaurantsQuery.data ?? [], [restaurantsQuery.data]);
  const requestedRestaurantId = searchParams.get("restaurant");

  const activeRestaurant = useMemo(() => {
    if (restaurants.length === 0) {
      return null;
    }
    return (
      restaurants.find((restaurant) => String(restaurant.id) === String(requestedRestaurantId)) ||
      restaurants[0]
    );
  }, [restaurants, requestedRestaurantId]);

  const selectRestaurant = (nextId) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("restaurant", nextId);
    setSearchParams(nextParams, { replace: true });
  };

  return {
    restaurants,
    activeRestaurant,
    activeRestaurantId: activeRestaurant?.id ?? null,
    selectRestaurant,
    restaurantsQuery,
    searchParams,
  };
}

export default useActiveStaffRestaurant;
