import { Utensils } from "lucide-react";

import ThemeToggle from "@/components/ThemeToggle";
import "./styles.css";

const MenuHeader = ({ name, description, availableCount, totalCount }) => {
  return (
    <header className="menu-header">
      <div className="menu-header__eyebrow">
        <span className="sm-badge sm-badge--success">
          <Utensils size={12} aria-hidden="true" className="menu-header__icon" />
          Live Kitchen Menu
        </span>
        <ThemeToggle />
      </div>

      <h1 className="menu-header__title">{name}</h1>
      {description && <p className="menu-header__description">{description}</p>}

      <div className="menu-header__stats">
        <span className="menu-header__stat">
          <strong>{availableCount}</strong> available today
        </span>
        <span className="menu-header__divider" aria-hidden="true">
          ·
        </span>
        <span className="menu-header__stat">
          <strong>{totalCount}</strong> total dishes
        </span>
      </div>
    </header>
  );
};

export default MenuHeader;
