import { ExternalLink, Store } from "lucide-react";
import { Link } from "react-router-dom";

import "./styles.css";

const AvailabilityHeader = ({
  restaurants,
  activeRestaurant,
  onSelectRestaurant,
  availableCount,
  totalCount,
  isItemsLoading,
}) => {
  const hasMultipleRestaurants = restaurants.length > 1;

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

      {activeRestaurant && (
        <div className="availability-header__restaurant-bar">
          <div className="availability-header__restaurant-label">
            <Store size={16} aria-hidden="true" />
            {hasMultipleRestaurants ? (
              <label htmlFor="staff-restaurant-select">Active restaurant</label>
            ) : (
              <span>Restaurant</span>
            )}
          </div>

          {hasMultipleRestaurants ? (
            <select
              id="staff-restaurant-select"
              className="availability-header__select"
              value={String(activeRestaurant.id)}
              onChange={(event) => onSelectRestaurant(event.target.value)}
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={String(restaurant.id)}>
                  {restaurant.name}
                  {!restaurant.is_active ? " (Inactive)" : ""}
                </option>
              ))}
            </select>
          ) : (
            <div className="availability-header__single-name">
              <strong>{activeRestaurant.name}</strong>
              {!activeRestaurant.is_active && <span className="sm-badge">Inactive</span>}
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default AvailabilityHeader;
