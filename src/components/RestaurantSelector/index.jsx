import { Store } from "lucide-react";

import "./styles.css";

const RestaurantSelector = ({
  restaurants,
  activeRestaurant,
  onSelectRestaurant,
  selectId = "staff-restaurant-select",
}) => {
  if (!activeRestaurant) {
    return null;
  }

  const hasMultipleRestaurants = restaurants.length > 1;

  return (
    <div className="restaurant-selector">
      <div className="restaurant-selector__label">
        <Store size={16} aria-hidden="true" />
        {hasMultipleRestaurants ? (
          <label htmlFor={selectId}>Active restaurant</label>
        ) : (
          <span>Restaurant</span>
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
          {!activeRestaurant.is_active && <span className="sm-badge">Inactive</span>}
        </div>
      )}
    </div>
  );
};

export default RestaurantSelector;
