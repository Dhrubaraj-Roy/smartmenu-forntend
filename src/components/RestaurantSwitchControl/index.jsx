import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { menuQueryKeys } from "@/services/menu";
import "./styles.css";

function patchRestaurantInCache(queryClient, restaurantId, patch) {
  queryClient.setQueryData(menuQueryKeys.staffRestaurants(), (oldList) => {
    if (!Array.isArray(oldList)) {
      return oldList;
    }
    return oldList.map((entry) => (entry.id === restaurantId ? { ...entry, ...patch } : entry));
  });
}

/**
 * Shared optimistic switch control for restaurant-level boolean toggles
 * (`is_open`, `table_ordering_enabled`, etc.).
 */
const RestaurantSwitchControl = ({
  restaurant,
  field,
  value,
  mutationFn,
  ariaLabel,
  tooltip,
  label,
  icon,
  stateClassName,
  className = "",
  errorNoun = "status",
}) => {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState("");

  const isActive = Boolean(restaurant?.is_active);

  const toggleMutation = useMutation({
    mutationFn: (nextValue) => mutationFn(restaurant.id, nextValue),
    onMutate: async (nextValue) => {
      setErrorMessage("");
      const restaurantsKey = menuQueryKeys.staffRestaurants();
      await queryClient.cancelQueries({ queryKey: restaurantsKey });
      const previousRestaurants = queryClient.getQueryData(restaurantsKey);
      patchRestaurantInCache(queryClient, restaurant.id, { [field]: nextValue });
      return { previousRestaurants };
    },
    onSuccess: (updatedRestaurant) => {
      if (updatedRestaurant) {
        patchRestaurantInCache(queryClient, updatedRestaurant.id, updatedRestaurant);
      }
    },
    onError: (error, _nextValue, context) => {
      if (context?.previousRestaurants !== undefined) {
        queryClient.setQueryData(menuQueryKeys.staffRestaurants(), context.previousRestaurants);
      }
      const detail = error?.message || "Please try again.";
      setErrorMessage(`Could not update ${errorNoun} for ${restaurant.name}. (${detail})`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: menuQueryKeys.staffRestaurants() });
      if (restaurant?.slug) {
        queryClient.invalidateQueries({ queryKey: ["public-menu", restaurant.slug] });
      }
    },
  });

  if (!restaurant) {
    return null;
  }

  return (
    <div className={`restaurant-switch-control ${className}`.trim()}>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={ariaLabel}
        disabled={!isActive || toggleMutation.isPending}
        onClick={() => toggleMutation.mutate(!value)}
        title={tooltip}
        className={`restaurant-switch-toggle ${stateClassName}`.trim()}
      >
        {icon}
        <span className="restaurant-switch-toggle__label">{label}</span>
        <span className="sm-switch__track" aria-hidden="true">
          <span className="sm-switch__thumb" />
        </span>
      </button>

      {errorMessage && (
        <p className="restaurant-switch-control__error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default RestaurantSwitchControl;
