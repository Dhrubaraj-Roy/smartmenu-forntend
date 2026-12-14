import CategoryVisual from "@/components/CategoryVisual";
import { getCategoryVisual } from "@/helpers/categoryVisuals";
import DishCard from "@/pages/PublicMenuPage/components/DishCard";
import "./styles.css";

const SearchResultsView = ({
  categories,
  currency,
  searchQuery,
  canOrder = false,
  cartQuantities = {},
  isCartLimitReached = false,
  onAddItem,
  onDecreaseItem,
}) => {
  const totalMatches = categories.reduce((sum, category) => sum + (category.items?.length || 0), 0);

  return (
    <div className="search-results" aria-live="polite">
      <p className="search-results__summary">
        Found <strong>{totalMatches}</strong> {totalMatches === 1 ? "dish" : "dishes"} matching
        &ldquo;{searchQuery.trim()}&rdquo;
      </p>

      <div className="search-results__groups">
        {categories.map((category) => {
          const visual = getCategoryVisual(category.name);
          return (
            <div key={category.id} className="search-results__group">
              <div className="search-results__group-header">
                <div className="search-results__thumb">
                  <CategoryVisual visual={visual} alt="" showIconBadge={false} />
                </div>
                <h3 className="search-results__group-title">{category.name}</h3>
                <span className="sm-badge">{category.items.length}</span>
              </div>

              <div className="search-results__items">
                {category.items.map((item) => (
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
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SearchResultsView;
