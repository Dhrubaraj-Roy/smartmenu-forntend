import { ChevronRight } from "lucide-react";

import CategoryVisual from "@/components/CategoryVisual";
import { summarizeCategory } from "@/helpers/categoryVisuals";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import "./styles.css";

const CategoryBoxCard = ({
  category,
  visual,
  currency,
  statusLabel = "",
  statusTone = "neutral",
  muted = false,
  ctaLabel = "View",
  onSelect,
}) => {
  const { totalCount, minPrice, previewNames } = summarizeCategory(category);

  return (
    <button
      type="button"
      className={`category-box-card ${muted ? "category-box-card--muted" : ""}`.trim()}
      onClick={() => onSelect(category)}
      aria-label={`Open ${category.name} (${totalCount} ${totalCount === 1 ? "dish" : "dishes"})`}
    >
      <div className="category-box-card__media">
        <CategoryVisual visual={visual} alt={category.name} />
        <span className="category-box-card__count-pill">
          {totalCount} {totalCount === 1 ? "item" : "items"}
        </span>
        {statusLabel && (
          <span
            className={`category-box-card__status-pill ${
              statusTone === "success" ? "category-box-card__status-pill--partial" : ""
            }`.trim()}
          >
            {statusLabel}
          </span>
        )}
      </div>

      <div className="category-box-card__body">
        <h3 className="category-box-card__title">{category.name}</h3>
        {previewNames ? (
          <p className="category-box-card__preview">{previewNames}</p>
        ) : (
          <p className="category-box-card__preview">No dishes yet</p>
        )}

        <div className="category-box-card__footer">
          {minPrice !== null ? (
            <span className="category-box-card__price">
              From {formatCompactPrice(minPrice, currency)}
            </span>
          ) : (
            <span className="category-box-card__price">Empty section</span>
          )}
          <span className="category-box-card__cta" aria-hidden="true">
            <span>{ctaLabel}</span>
            <ChevronRight size={14} />
          </span>
        </div>
      </div>
    </button>
  );
};

export default CategoryBoxCard;
