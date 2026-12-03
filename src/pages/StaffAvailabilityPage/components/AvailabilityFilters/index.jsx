import { Search, X } from "lucide-react";

import { DIETARY_LABELS, DIETARY_TYPES } from "@/constants/dietaryTypes";
import "./styles.css";

const AVAILABILITY_OPTIONS = [
  { value: "all", label: "All status" },
  { value: "available", label: "Available today" },
  { value: "unavailable", label: "Unavailable" },
];

const DIETARY_OPTIONS = [
  { value: "", label: "All dietary" },
  { value: DIETARY_TYPES.VEG, label: DIETARY_LABELS[DIETARY_TYPES.VEG] },
  { value: DIETARY_TYPES.NON_VEG, label: DIETARY_LABELS[DIETARY_TYPES.NON_VEG] },
  { value: DIETARY_TYPES.VEGAN, label: DIETARY_LABELS[DIETARY_TYPES.VEGAN] },
  { value: DIETARY_TYPES.EGG, label: DIETARY_LABELS[DIETARY_TYPES.EGG] },
];

const AvailabilityFilters = ({
  searchValue,
  onSearchChange,
  categories,
  categoryFilter,
  onCategoryChange,
  availabilityFilter,
  onAvailabilityChange,
  dietaryFilter,
  onDietaryChange,
  hasActiveFilters,
  onClearFilters,
  visibleCount,
  allVisibleSelected,
  onToggleSelectAllVisible,
  isFetching,
}) => {
  return (
    <section className="availability-filters" aria-label="Filter dishes">
      <div className="availability-filters__top-row">
        <div className="availability-filters__search-box">
          <Search size={16} className="availability-filters__search-icon" aria-hidden="true" />
          <input
            type="search"
            className="availability-filters__search-input"
            placeholder="Search dishes…"
            aria-label="Search dishes"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchValue && (
            <button
              type="button"
              className="availability-filters__clear-input"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <select
          className="availability-filters__category-select"
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="availability-filters__reset-btn"
            onClick={onClearFilters}
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="availability-filters__chips-row">
        <div className="availability-filters__chips" role="group" aria-label="Availability status">
          {AVAILABILITY_OPTIONS.map((option) => {
            const isSelected = availabilityFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                className={`staff-chip ${isSelected ? "staff-chip--active" : ""}`.trim()}
                aria-pressed={isSelected}
                onClick={() => onAvailabilityChange(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <span className="availability-filters__divider" aria-hidden="true" />

        <div className="availability-filters__chips" role="group" aria-label="Dietary filter">
          {DIETARY_OPTIONS.map((option) => {
            const isSelected = dietaryFilter === option.value;
            return (
              <button
                key={option.value || "all"}
                type="button"
                className={`staff-chip ${isSelected ? "staff-chip--active" : ""}`.trim()}
                aria-pressed={isSelected}
                onClick={() => onDietaryChange(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="availability-filters__end-controls">
          {isFetching && (
            <span className="availability-filters__syncing" aria-live="polite">
              Syncing…
            </span>
          )}
          {visibleCount > 0 && (
            <button
              type="button"
              className="availability-filters__select-all-btn"
              onClick={onToggleSelectAllVisible}
            >
              {allVisibleSelected ? "Deselect all" : `Select all (${visibleCount})`}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default AvailabilityFilters;
