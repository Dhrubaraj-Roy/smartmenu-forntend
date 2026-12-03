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
  return (
    <header className="availability-header">
      <div className="availability-header__top">
        <div>
          <h1 className="sm-card-title">Daily Availability Board</h1>
          <p className="sm-card-subtitle">
            Switch dishes on or off for today&apos;s service. Changes update the customer QR menu
            right away.
          </p>
        </div>

        {activeRestaurant && (
          <div className="availability-header__meta">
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
          </div>
        )}
      </div>

      <RestaurantSelector
        restaurants={restaurants}
        activeRestaurant={activeRestaurant}
        onSelectRestaurant={onSelectRestaurant}
      />
    </header>
  );
};

export default AvailabilityHeader;
