import { ArrowUp, Search, Sparkles, X } from "lucide-react";

import RestaurantMonogram from "@/components/RestaurantMonogram";
import { DIETARY_LABELS, DIETARY_TYPES } from "@/constants/dietaryTypes";
import "./styles.css";

const DIETARY_OPTIONS = [
  { value: "", label: "All" },
  { value: DIETARY_TYPES.VEG, label: DIETARY_LABELS[DIETARY_TYPES.VEG] },
  { value: DIETARY_TYPES.NON_VEG, label: DIETARY_LABELS[DIETARY_TYPES.NON_VEG] },
  { value: DIETARY_TYPES.VEGAN, label: DIETARY_LABELS[DIETARY_TYPES.VEGAN] },
  { value: DIETARY_TYPES.EGG, label: DIETARY_LABELS[DIETARY_TYPES.EGG] },
];

const MenuFilters = ({
  searchValue,
  onSearchChange,
  dietaryType,
  onDietaryChange,
  isSpecialOnly,
  onSpecialToggle,
  hasActiveFilters,
  onClearFilters,
  isFetching,
  stickyRestaurant = null,
}) => {
  return (
    <section className="menu-filters" aria-label="Filter menu dishes">
      {stickyRestaurant && (
        <div className="menu-filters__sticky-brand">
          <div className="menu-filters__sticky-identity">
            <RestaurantMonogram
              name={stickyRestaurant.name}
              slug={stickyRestaurant.slug}
              logoSrc={stickyRestaurant.logoSrc}
              size="sm"
            />
            <span className="menu-filters__sticky-name">{stickyRestaurant.name}</span>
            {stickyRestaurant.isOpen === false ? (
              <span className="menu-filters__sticky-closed">Closed</span>
            ) : stickyRestaurant.availableCount > 0 ? (
              <span className="menu-filters__sticky-live">
                <span className="menu-filters__sticky-live-dot" aria-hidden="true" />
                {stickyRestaurant.availableCount} live
              </span>
            ) : (
              <span className="menu-filters__sticky-live">
                <span className="menu-filters__sticky-live-dot" aria-hidden="true" />
                Open
              </span>
            )}
          </div>
          {stickyRestaurant.onScrollTop && (
            <button
              type="button"
              className="menu-filters__top-btn"
              onClick={stickyRestaurant.onScrollTop}
              aria-label="Scroll to restaurant header"
            >
              <ArrowUp size={13} aria-hidden="true" />
              <span>Top</span>
            </button>
          )}
        </div>
      )}

      <div className="menu-filters__search-row">
        <div className="menu-filters__search-box">
          <Search size={16} className="menu-filters__search-icon" aria-hidden="true" />
          <input
            type="search"
            className="menu-filters__search-input"
            placeholder="Search dishes or ingredients…"
            aria-label="Search dishes"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchValue && (
            <button
              type="button"
              className="menu-filters__clear-input"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <button type="button" className="menu-filters__reset-btn" onClick={onClearFilters}>
            Clear filters
          </button>
        )}
      </div>

      <div className="menu-filters__chips" role="group" aria-label="Dietary and special filters">
        <div className="menu-filters__chip-group" role="group" aria-label="Dietary filter">
          {DIETARY_OPTIONS.map((option) => {
            const isSelected = dietaryType === option.value;
            return (
              <button
                key={option.value || "all"}
                type="button"
                className={`filter-chip ${isSelected ? "filter-chip--active" : ""}`.trim()}
                aria-pressed={isSelected}
                onClick={() => onDietaryChange(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <span className="menu-filters__divider" aria-hidden="true" />

        <div className="menu-filters__chip-group" role="group" aria-label="Menu highlights">
          <button
            type="button"
            className={`filter-chip filter-chip--special ${isSpecialOnly ? "filter-chip--active" : ""}`.trim()}
            aria-pressed={isSpecialOnly}
            onClick={onSpecialToggle}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Chef&apos;s Specials</span>
          </button>
        </div>

        {isFetching && (
          <span className="menu-filters__syncing" aria-live="polite">
            Updating…
          </span>
        )}
      </div>
    </section>
  );
};

export default MenuFilters;
