import { DoorClosed, UtensilsCrossed } from "lucide-react";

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
  tableNumber = "",
  showThemeToggle = true,
}) => {
  const isRestaurantOpen = restaurant?.is_open ?? true;
  const branding = getRestaurantBranding(restaurant || { name, slug });
  const hasBanner = Boolean(branding.bannerDesktop || branding.bannerMobile);

  return (
    <header
      className={`menu-header ${hasBanner ? "menu-header--branded" : ""} ${
        !isRestaurantOpen ? "menu-header--closed" : ""
      }`.trim()}
    >
      {hasBanner && <RestaurantBannerBackdrop branding={branding} />}

      <div className="menu-header__eyebrow">
        <div className="menu-header__badges">
          {isRestaurantOpen ? (
            <span className="sm-badge sm-badge--success">
              <span className="menu-header__live-dot" aria-hidden="true" />
              <UtensilsCrossed size={12} aria-hidden="true" className="menu-header__icon" />
              <span>{availableCount > 0 ? "Open Now · Live Menu" : "Open Now"}</span>
            </span>
          ) : (
            <span className="sm-badge menu-header__badge--closed">
              <DoorClosed size={12} aria-hidden="true" className="menu-header__icon" />
              <span>Closed Now</span>
            </span>
          )}
          {tableNumber && (
            <span className="sm-badge menu-header__badge--table">
              Ordering · Table {tableNumber}
            </span>
          )}
        </div>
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
        {isRestaurantOpen ? (
          <span className="menu-header__stat-pill">
            <strong>{availableCount}</strong> available today
          </span>
        ) : (
          <span className="menu-header__stat-pill menu-header__stat-pill--closed">
            <strong>Closed</strong> for service
          </span>
        )}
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
