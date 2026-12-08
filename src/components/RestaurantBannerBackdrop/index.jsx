import { useState } from "react";

import "./styles.css";

/**
 * Responsive desktop/mobile restaurant banner background with feathered blending
 * and light/dark mode contrast scrims.
 */
const RestaurantBannerBackdrop = ({ branding, className = "" }) => {
  const desktopSrc = branding?.bannerDesktop || "";
  const mobileSrc = branding?.bannerMobile || "";
  const fallbackSrc = desktopSrc || mobileSrc;
  const sourceKey = `${desktopSrc}|${mobileSrc}`;
  const [failedKey, setFailedKey] = useState(null);

  if (!fallbackSrc || failedKey === sourceKey) {
    return null;
  }

  return (
    <div className={`restaurant-banner-backdrop ${className}`.trim()} aria-hidden="true">
      <picture className="restaurant-banner-backdrop__picture">
        {mobileSrc && desktopSrc && mobileSrc !== desktopSrc && (
          <source media="(max-width: 640px)" srcSet={mobileSrc} />
        )}
        <img
          src={fallbackSrc}
          alt=""
          className="restaurant-banner-backdrop__img"
          loading="eager"
          decoding="async"
          onError={() => setFailedKey(sourceKey)}
        />
      </picture>
      <div className="restaurant-banner-backdrop__scrim" />
    </div>
  );
};

export default RestaurantBannerBackdrop;
