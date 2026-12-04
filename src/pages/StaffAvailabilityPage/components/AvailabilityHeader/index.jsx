import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

import RestaurantSelector from "@/components/RestaurantSelector";
import "./styles.css";

const AvailabilityHeader = ({
  restaurants,
  activeRestaurant,
  onSelectRestaurant,
  availableCount,
  totalCount,
  isItemsLoading,
}) => {
  const headerActions = activeRestaurant ? (
    <>
      {!isItemsLoading && (
        <span className="sm-badge sm-badge--success">
          {availableCount} of {totalCount} available today
        </span>
      )}
      <Link
        to={`/menu/${activeRestaurant.slug}`}
        className="availability-header__preview-link"
        target="_blank"
        rel="noreferrer"
      >
        <span>View public menu</span>
        <ExternalLink size={14} aria-hidden="true" />
      </Link>
    </>
  ) : null;

  return (
    <header className="availability-header">
      <RestaurantSelector
        restaurants={restaurants}
        activeRestaurant={activeRestaurant}
        onSelectRestaurant={onSelectRestaurant}
        actions={headerActions}
      />

      <div className="availability-header__top">
        <div>
          <h1 className="sm-card-title">Daily Availability Board</h1>
          <p className="sm-card-subtitle">
            Switch dishes on or off for today&apos;s service. Changes update the customer QR menu
            right away.
          </p>
        </div>
      </div>
    </header>
  );
};

export default AvailabilityHeader;
