import { useState } from "react";

import { getRestaurantMonogram } from "@/helpers/restaurant";
import { getRestaurantBranding } from "@/helpers/restaurantBranding";
import "./styles.css";

/**
 * Brand monogram or restaurant logo badge displayed alongside headers and workspace chips.
 */
const RestaurantMonogram = ({ name, slug = "", logoSrc = null, size = "md", className = "" }) => {
  const resolvedLogo = logoSrc || getRestaurantBranding({ name, slug }).logo;
  const [failedLogoSrc, setFailedLogoSrc] = useState(null);

  const showLogo = Boolean(resolvedLogo && failedLogoSrc !== resolvedLogo);

  return (
    <div
      className={`restaurant-monogram restaurant-monogram--${size} ${showLogo ? "restaurant-monogram--logo" : ""} ${className}`.trim()}
      aria-hidden="true"
    >
      {showLogo ? (
        <img
          src={resolvedLogo}
          alt=""
          className="restaurant-monogram__img"
          loading="eager"
          decoding="async"
          onError={() => setFailedLogoSrc(resolvedLogo)}
        />
      ) : (
        <span>{getRestaurantMonogram(name)}</span>
      )}
    </div>
  );
};

export default RestaurantMonogram;
