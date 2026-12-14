import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import CategoryModalShell from "@/components/CategoryModalShell";
import DishCard from "@/pages/PublicMenuPage/components/DishCard";
import "./styles.css";

const CategoryModal = ({
  category,
  categories,
  currency,
  activeFilterLabel,
  canOrder = false,
  cartQuantities = {},
  isCartLimitReached = false,
  onAddItem,
  onDecreaseItem,
  onSelectCategory,
  onClose,
}) => {
  const [localSearch, setLocalSearch] = useState("");

  const sortedAndFilteredItems = useMemo(() => {
    if (!category?.items) {
      return [];
    }
    const query = localSearch.trim().toLowerCase();
    const filtered = query
      ? category.items.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            (item.description && item.description.toLowerCase().includes(query))
        )
      : category.items;

    return [...filtered].sort((a, b) => {
      const aAvail = a.is_available_today !== false ? 0 : 1;
      const bAvail = b.is_available_today !== false ? 0 : 1;
      return aAvail - bAvail;
    });
  }, [category, localSearch]);

  if (!category) {
    return null;
  }

  const showLocalSearch = category.items.length >= 7;

  return (
    <CategoryModalShell
      category={category}
      categories={categories}
      badgeLabel={`${category.items.length} ${category.items.length === 1 ? "dish" : "dishes"}`}
      subtitle={activeFilterLabel ? `Filtered by ${activeFilterLabel}` : ""}
      onSelectCategory={onSelectCategory}
      onClose={onClose}
      toolbar={
        showLocalSearch ? (
          <div className="category-modal__search-wrap">
            <div className="category-modal__search-box">
              <Search size={15} className="category-modal__search-icon" aria-hidden="true" />
              <input
                type="search"
                className="category-modal__search-input"
                placeholder={`Filter inside ${category.name}…`}
                aria-label={`Filter dishes inside ${category.name}`}
                value={localSearch}
                onChange={(event) => setLocalSearch(event.target.value)}
              />
              {localSearch && (
                <button
                  type="button"
                  className="category-modal__search-clear"
                  onClick={() => setLocalSearch("")}
                  aria-label="Clear category search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        ) : null
      }
    >
      {sortedAndFilteredItems.length === 0 ? (
        <div className="category-modal__empty">
          No dishes match &ldquo;{localSearch.trim()}&rdquo; in {category.name}.
        </div>
      ) : (
        <div className="category-modal__items">
          {sortedAndFilteredItems.map((item) => (
            <DishCard
              key={item.id}
              item={item}
              currency={currency}
              canOrder={canOrder}
              quantityInCart={cartQuantities[item.id] || 0}
              isCartLimitReached={isCartLimitReached}
              onAdd={onAddItem}
              onDecrease={onDecreaseItem}
            />
          ))}
        </div>
      )}
    </CategoryModalShell>
  );
};

export default CategoryModal;
