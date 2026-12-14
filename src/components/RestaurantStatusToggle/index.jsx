import { DoorClosed, Store } from "lucide-react";

import RestaurantSwitchControl from "@/components/RestaurantSwitchControl";
import { toggleRestaurantStatus } from "@/services/menu";
import "./styles.css";

/**
 * One-click staff switch to mark a restaurant Open or Closed for customers.
 */
const RestaurantStatusToggle = ({ restaurant, className = "" }) => {
  if (!restaurant) {
    return null;
  }

  const isActive = Boolean(restaurant.is_active);
  const isOpen = restaurant.is_open ?? true;

  const stateClass = !isActive
    ? "restaurant-switch-toggle--inactive"
    : isOpen
      ? "restaurant-switch-toggle--on sm-switch--on"
      : "restaurant-status-toggle--closed";

  const tooltip = !isActive
    ? "Restaurant is deactivated by an administrator"
    : isOpen
      ? "Restaurant is open to customers — click to close"
      : "Restaurant is closed to customers — click to open";

  return (
    <RestaurantSwitchControl
      restaurant={restaurant}
      field="is_open"
      value={isOpen}
      mutationFn={toggleRestaurantStatus}
      ariaLabel={`Toggle ${restaurant.name} open or closed`}
      tooltip={tooltip}
      label={!isActive ? "Inactive" : isOpen ? "Open" : "Closed"}
      icon={
        isOpen ? (
          <Store size={14} className="restaurant-switch-toggle__icon" aria-hidden="true" />
        ) : (
          <DoorClosed size={14} className="restaurant-switch-toggle__icon" aria-hidden="true" />
        )
      }
      stateClassName={`restaurant-status-toggle ${stateClass}`}
      className={className}
      errorNoun="status"
    />
  );
};

export default RestaurantStatusToggle;
