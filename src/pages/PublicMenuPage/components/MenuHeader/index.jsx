import { UtensilsCrossed } from "lucide-react";

import ThemeToggle from "@/components/ThemeToggle";
import "./styles.css";

function getRestaurantMonogram(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "SM";
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const MenuHeader = ({ name, description, availableCount, totalCount, categoryCount }) => {
  const isLive = availableCount > 0;
  const monogram = getRestaurantMonogram(name);

  return (
    <header className="menu-header">
      <div className="menu-header__eyebrow">
        <span className={`sm-badge ${isLive ? "sm-badge--success" : ""}`.trim()}>
          {isLive && <span className="menu-header__live-dot" aria-hidden="true" />}
          <UtensilsCrossed size={12} aria-hidden="true" className="menu-header__icon" />
          <span>{isLive ? "Live Kitchen Menu" : "Menu Preview"}</span>
        </span>
        <ThemeToggle />
      </div>

      <div className="menu-header__brand">
        <div className="menu-header__logo" aria-hidden="true">
          <span>{monogram}</span>
        </div>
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
