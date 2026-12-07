import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DoorClosed, Store } from "lucide-react";
import { useState } from "react";

import { menuQueryKeys, toggleRestaurantStatus } from "@/services/menu";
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
 * One-click staff switch to mark a restaurant Open or Closed for customers.
 * Applies optimistic cache updates and rolls back cleanly on network errors.
 */
const RestaurantStatusToggle = ({ restaurant, className = "" }) => {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState("");

  const isActive = Boolean(restaurant?.is_active);
  const isOpen = restaurant?.is_open ?? true;

  const statusMutation = useMutation({
    mutationFn: (nextIsOpen) => toggleRestaurantStatus(restaurant.id, nextIsOpen),
    onMutate: async (nextIsOpen) => {
      setErrorMessage("");
      const restaurantsKey = menuQueryKeys.staffRestaurants();
      await queryClient.cancelQueries({ queryKey: restaurantsKey });
      const previousRestaurants = queryClient.getQueryData(restaurantsKey);
      patchRestaurantInCache(queryClient, restaurant.id, { is_open: nextIsOpen });
      return { previousRestaurants };
    },
    onSuccess: (updatedRestaurant) => {
      if (updatedRestaurant) {
        patchRestaurantInCache(queryClient, updatedRestaurant.id, updatedRestaurant);
      }
    },
    onError: (error, _nextIsOpen, context) => {
      if (context?.previousRestaurants !== undefined) {
        queryClient.setQueryData(menuQueryKeys.staffRestaurants(), context.previousRestaurants);
      }
      const detail = error?.message || "Please try again.";
      setErrorMessage(`Could not update status for ${restaurant.name}. (${detail})`);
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

  const stateClass = !isActive
    ? "restaurant-status-toggle--inactive"
    : isOpen
      ? "restaurant-status-toggle--open sm-switch--on"
      : "restaurant-status-toggle--closed";

  const tooltip = !isActive
    ? "Restaurant is deactivated by an administrator"
    : isOpen
      ? "Restaurant is open to customers — click to close"
      : "Restaurant is closed to customers — click to open";

  return (
    <div className={`restaurant-status-control ${className}`.trim()}>
      <button
        type="button"
        role="switch"
        aria-checked={isOpen}
        aria-label={`Toggle ${restaurant.name} open or closed`}
        disabled={!isActive || statusMutation.isPending}
        onClick={() => statusMutation.mutate(!isOpen)}
        title={tooltip}
        className={`restaurant-status-toggle ${stateClass}`.trim()}
      >
        {isOpen ? (
          <Store size={14} className="restaurant-status-toggle__icon" aria-hidden="true" />
        ) : (
          <DoorClosed size={14} className="restaurant-status-toggle__icon" aria-hidden="true" />
        )}
        <span className="restaurant-status-toggle__label">
          {!isActive ? "Inactive" : isOpen ? "Open" : "Closed"}
        </span>
        <span className="sm-switch__track" aria-hidden="true">
          <span className="sm-switch__thumb" />
        </span>
      </button>

      {errorMessage && (
        <p className="restaurant-status-control__error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default RestaurantStatusToggle;
