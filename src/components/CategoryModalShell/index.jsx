import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";

import CategoryVisual, { CategoryIcon } from "@/components/CategoryVisual";
import { getCategoryVisual } from "@/helpers/categoryVisuals";
import "./styles.css";

const CategoryModalShell = ({
  category,
  categories = [],
  badgeLabel,
  subtitle,
  toolbar,
  onSelectCategory,
  onClose,
  children,
}) => {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!category) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [category, onClose]);

  if (!category) {
    return null;
  }

  const visual = getCategoryVisual(category.name);
  const currentIndex = categories.findIndex((entry) => entry.id === category.id);
  const prevCategory = currentIndex > 0 ? categories[currentIndex - 1] : null;
  const nextCategory =
    currentIndex >= 0 && currentIndex < categories.length - 1 ? categories[currentIndex + 1] : null;

  return (
    <div className="category-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="category-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="category-modal__hero">
          <CategoryVisual
            visual={visual}
            alt={category.name}
            showIconBadge={false}
            loading="eager"
          />
          <div className="category-modal__hero-scrim" aria-hidden="true" />

          <button
            ref={closeBtnRef}
            type="button"
            className="category-modal__close"
            onClick={onClose}
            aria-label="Close category menu"
          >
            <X size={18} />
          </button>

          <div className="category-modal__hero-content">
            {badgeLabel && (
              <span className="category-modal__hero-badge">
                <CategoryIcon name={visual.iconName} size={14} />
                <span>{badgeLabel}</span>
              </span>
            )}
            <h2 id="category-modal-title" className="category-modal__title">
              {category.name}
            </h2>
            {subtitle && <p className="category-modal__filter-note">{subtitle}</p>}
          </div>
        </div>

        {toolbar}

        <div className="category-modal__body">{children}</div>

        {categories.length > 1 && onSelectCategory && (
          <footer className="category-modal__footer">
            <button
              type="button"
              className="category-modal__nav-btn"
              disabled={!prevCategory}
              onClick={() => prevCategory && onSelectCategory(prevCategory)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
              <span>{prevCategory ? prevCategory.name : "Start"}</span>
            </button>

            <button
              type="button"
              className="category-modal__nav-btn category-modal__nav-btn--next"
              disabled={!nextCategory}
              onClick={() => nextCategory && onSelectCategory(nextCategory)}
            >
              <span>{nextCategory ? nextCategory.name : "End"}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </footer>
        )}
      </div>
    </div>
  );
};

export default CategoryModalShell;
