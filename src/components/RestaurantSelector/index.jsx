import RestaurantMonogram from "@/components/RestaurantMonogram";
import "./styles.css";

const RestaurantSelector = ({
  restaurants,
  activeRestaurant,
  onSelectRestaurant,
  selectId = "staff-restaurant-select",
  actions = null,
}) => {
  if (!activeRestaurant) {
    return null;
  }

  const hasMultipleRestaurants = restaurants.length > 1;
  const isLive = Boolean(activeRestaurant.is_active);

  return (
    <div className="restaurant-selector">
      <div className="restaurant-selector__identity">
        <RestaurantMonogram name={activeRestaurant.name} size="md" />

        <div className="restaurant-selector__copy">
          <div className="restaurant-selector__eyebrow">
            {hasMultipleRestaurants ? (
              <label htmlFor={selectId} className="restaurant-selector__label">
                Active restaurant
              </label>
            ) : (
              <span className="restaurant-selector__label">Restaurant</span>
            )}

            <span className={`sm-badge ${isLive ? "sm-badge--success" : ""}`.trim()}>
              {isLive && <span className="restaurant-selector__live-dot" aria-hidden="true" />}
              <span>{isLive ? "Live QR menu" : "Inactive"}</span>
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
                  {!restaurant.is_active ? " (Inactive)" : ""}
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

      {actions && <div className="restaurant-selector__actions">{actions}</div>}
    </div>
  );
};

export default RestaurantSelector;
