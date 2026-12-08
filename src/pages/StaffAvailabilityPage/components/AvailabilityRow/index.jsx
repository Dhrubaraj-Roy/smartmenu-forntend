import { Sparkles } from "lucide-react";

import DietaryBadge from "@/components/DietaryBadge";
import { formatPrice } from "@/helpers/formatCurrency";
import "./styles.css";

const AvailabilityRow = ({
  item,
  currency,
  isSelected,
  isUpdating,
  isHiddenOnFreePlan = false,
  onToggleSelect,
  onToggleAvailability,
}) => {
  const switchLabel = `Toggle availability for ${item.name}`;

  return (
    <article
      className={`availability-row ${!item.is_available_today ? "availability-row--unavailable" : ""} ${isSelected ? "availability-row--selected" : ""}`.trim()}
    >
      <label className="availability-row__checkbox-wrap">
        <input
          type="checkbox"
          className="availability-row__checkbox"
          checked={isSelected}
          aria-label={`Select ${item.name}`}
          onChange={() => onToggleSelect(item.id)}
        />
      </label>

      <div className="availability-row__info">
        <div className="availability-row__title-line">
          <h3 className="availability-row__title">{item.name}</h3>
          <span className="availability-row__price">{formatPrice(item.price, currency)}</span>
        </div>

        <div className="availability-row__badges">
          <DietaryBadge type={item.dietary_type} />
          {item.is_special && (
            <span className="availability-row__special-tag">
              <Sparkles size={12} aria-hidden="true" />
              <span>Chef&apos;s Special</span>
            </span>
          )}
          {!item.is_active && <span className="availability-row__inactive-tag">Archived</span>}
          {isHiddenOnFreePlan && (
            <span className="sm-badge sm-limit-badge">Hidden on Free Plan</span>
          )}
        </div>

        {item.description && <p className="availability-row__desc">{item.description}</p>}
      </div>

      <div className="availability-row__action">
        <button
          type="button"
          role="switch"
          aria-checked={item.is_available_today}
          aria-label={switchLabel}
          disabled={isUpdating}
          onClick={() => onToggleAvailability(item)}
          className={`availability-switch ${item.is_available_today ? "availability-switch--on sm-switch--on" : "availability-switch--off"}`}
        >
          <span className="sm-switch__track" aria-hidden="true">
            <span className="sm-switch__thumb" />
          </span>
          <span className="availability-switch__text">
            {item.is_available_today ? "Available" : "Unavailable"}
          </span>
        </button>
      </div>
    </article>
  );
};

export default AvailabilityRow;
