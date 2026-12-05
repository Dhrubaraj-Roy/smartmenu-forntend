import { UtensilsCrossed } from "lucide-react";

import RestaurantBannerBackdrop from "@/components/RestaurantBannerBackdrop";
import RestaurantMonogram from "@/components/RestaurantMonogram";
import ThemeToggle from "@/components/ThemeToggle";
import { getRestaurantBranding } from "@/helpers/restaurantBranding";
import "./styles.css";

const MenuHeader = ({
  name,
  slug = "",
  description,
  availableCount,
  totalCount,
  categoryCount,
  restaurant = null,
  showThemeToggle = true,
}) => {
  const isLive = availableCount > 0;
  const branding = getRestaurantBranding(restaurant || { name, slug });
  const hasBanner = Boolean(branding.bannerDesktop || branding.bannerMobile);

  return (
    <header className={`menu-header ${hasBanner ? "menu-header--branded" : ""}`.trim()}>
      {hasBanner && <RestaurantBannerBackdrop branding={branding} />}

      <div className="menu-header__eyebrow">
        <span className={`sm-badge ${isLive ? "sm-badge--success" : ""}`.trim()}>
          {isLive && <span className="menu-header__live-dot" aria-hidden="true" />}
          <UtensilsCrossed size={12} aria-hidden="true" className="menu-header__icon" />
          <span>{isLive ? "Live Kitchen Menu" : "Menu Preview"}</span>
        </span>
        {showThemeToggle && <ThemeToggle />}
      </div>

      <div className="menu-header__brand">
        <RestaurantMonogram name={name} slug={slug} logoSrc={branding.logo} size="lg" />
        <div className="menu-header__brand-copy">
          <h1 className="menu-header__title">{name}</h1>
          {description && <p className="menu-header__description">{description}</p>}
        </div>
      </div>

      <div className="menu-header__stats">
        <span className="menu-header__stat-pill">
          <strong>{availableCount}</strong> available today
        </span>
        {typeof categoryCount === "number" && (
          <span className="menu-header__stat-pill">
            <strong>{categoryCount}</strong> {categoryCount === 1 ? "category" : "categories"}
          </span>
        )}
        <span className="menu-header__stat-pill">
          <strong>{totalCount}</strong> total dishes
        </span>
      </div>
    </header>
  );
};

export default MenuHeader;
