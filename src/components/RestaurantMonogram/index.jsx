import { getRestaurantMonogram } from "@/helpers/restaurant";
import "./styles.css";

/**
 * Brand monogram tile displayed alongside restaurant headers and workspace chips.
 */
const RestaurantMonogram = ({ name, size = "md", className = "" }) => {
  return (
    <div
      className={`restaurant-monogram restaurant-monogram--${size} ${className}`.trim()}
      aria-hidden="true"
    >
      <span>{getRestaurantMonogram(name)}</span>
    </div>
  );
};

export default RestaurantMonogram;
