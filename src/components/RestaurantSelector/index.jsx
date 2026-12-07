import { QueryClientContext } from "@tanstack/react-query";
import { useContext } from "react";

import RestaurantBannerBackdrop from "@/components/RestaurantBannerBackdrop";
import RestaurantMonogram from "@/components/RestaurantMonogram";
import RestaurantStatusToggle from "@/components/RestaurantStatusToggle";
import { getRestaurantBranding } from "@/helpers/restaurantBranding";
import "./styles.css";

const RestaurantSelector = ({
  restaurants,
  activeRestaurant,
  onSelectRestaurant,
  selectId = "staff-restaurant-select",
  actions = null,
  showStatusToggle = true,
}) => {
  const queryClient = useContext(QueryClientContext);

  if (!activeRestaurant) {
    return null;
  }

  const hasMultipleRestaurants = restaurants.length > 1;
  const isActive = Boolean(activeRestaurant.is_active);
  const isOpen = activeRestaurant.is_open ?? true;
  const isLive = isActive && isOpen;
  const branding = getRestaurantBranding(activeRestaurant);
  const hasBanner = Boolean(branding.bannerDesktop || branding.bannerMobile);

  const statusBadgeClass = !isActive
    ? "sm-badge"
    : isOpen
      ? "sm-badge sm-badge--success"
      : "sm-badge restaurant-selector__closed-badge";

  const statusLabel = !isActive ? "Inactive" : isOpen ? "Live QR menu" : "Closed to customers";

  return (
    <div
      className={`restaurant-selector ${hasBanner ? "restaurant-selector--branded" : ""}`.trim()}
    >
      {hasBanner && <RestaurantBannerBackdrop branding={branding} />}

      <div className="restaurant-selector__identity">
        <RestaurantMonogram
          name={activeRestaurant.name}
          slug={activeRestaurant.slug}
          logoSrc={branding.logo}
          size="md"
        />

        <div className="restaurant-selector__copy">
          <div className="restaurant-selector__eyebrow">
            {hasMultipleRestaurants ? (
              <label htmlFor={selectId} className="restaurant-selector__label">
                Active restaurant
              </label>
            ) : (
              <span className="restaurant-selector__label">Restaurant</span>
            )}

            <span className={statusBadgeClass}>
              {isLive && <span className="restaurant-selector__live-dot" aria-hidden="true" />}
              <span>{statusLabel}</span>
            </span>

            {activeRestaurant.slug && (
              <code className="restaurant-selector__slug">/menu/{activeRestaurant.slug}</code>
            )}
          </div>

          {hasMultipleRestaurants ? (
            <select
              id={selectId}
              className="restaurant-selector__select"
              value={String(activeRestaurant.id)}
              onChange={(event) => onSelectRestaurant(event.target.value)}
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={String(restaurant.id)}>
                  {restaurant.name}
                  {!restaurant.is_active
                    ? " (Inactive)"
                    : restaurant.is_open === false
                      ? " (Closed)"
                      : ""}
                </option>
              ))}
            </select>
          ) : (
            <div className="restaurant-selector__single-name">
              <strong>{activeRestaurant.name}</strong>
            </div>
          )}
        </div>
      </div>

      <div className="restaurant-selector__actions">
        {showStatusToggle && queryClient && (
          <RestaurantStatusToggle restaurant={activeRestaurant} />
        )}
        {actions}
      </div>
    </div>
  );
};

export default RestaurantSelector;
