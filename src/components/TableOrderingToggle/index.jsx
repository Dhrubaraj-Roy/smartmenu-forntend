import { QrCode } from "lucide-react";

import RestaurantSwitchControl from "@/components/RestaurantSwitchControl";
import { updateStaffRestaurant } from "@/services/menu";
import "./styles.css";

/**
 * Staff toggle switch controlling whether customers can place orders from table QR codes.
 */
const TableOrderingToggle = ({ restaurant, className = "" }) => {
  if (!restaurant) {
    return null;
  }

  const isActive = Boolean(restaurant.is_active);
  const isEnabled = restaurant.table_ordering_enabled ?? true;

  const stateClass = !isActive
    ? "restaurant-switch-toggle--inactive"
    : isEnabled
      ? "restaurant-switch-toggle--on sm-switch--on"
      : "table-ordering-toggle--paused";

  const tooltip = !isActive
    ? "Restaurant is deactivated by an administrator"
    : isEnabled
      ? "Table QR ordering is active — click to pause ordering"
      : "Table QR ordering is paused (view-only menu) — click to enable";

  return (
    <RestaurantSwitchControl
      restaurant={restaurant}
      field="table_ordering_enabled"
      value={isEnabled}
      mutationFn={(id, nextEnabled) =>
        updateStaffRestaurant(id, { table_ordering_enabled: nextEnabled })
      }
      ariaLabel={`Toggle table ordering for ${restaurant.name}`}
      tooltip={tooltip}
      label={isEnabled ? "Table Orders: On" : "Table Orders: Off"}
      icon={<QrCode size={14} className="restaurant-switch-toggle__icon" aria-hidden="true" />}
      stateClassName={`table-ordering-toggle ${stateClass}`}
      className={className}
      errorNoun="table ordering"
    />
  );
};

export default TableOrderingToggle;
