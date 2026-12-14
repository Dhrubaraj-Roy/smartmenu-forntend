import { Sparkles } from "lucide-react";

import DietaryBadge from "@/components/DietaryBadge";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import DishQuantityControl from "@/pages/PublicMenuPage/components/DishQuantityControl";
import "./styles.css";

const SpecialsSpotlight = ({
  categories,
  currency,
  onOpenCategory,
  canOrder = false,
  cartQuantities = {},
  isCartLimitReached = false,
  onAddItem,
  onDecreaseItem,
}) => {
  const specials = [];
  for (const category of categories) {
    for (const item of category.items || []) {
      if (item.is_special && item.is_available_today !== false) {
        specials.push({ ...item, categoryName: category.name, category });
      }
    }
  }

  if (specials.length === 0) {
    return null;
  }

  return (
    <section className="specials-spotlight" aria-label="Chef's Specials">
      <div className="specials-spotlight__header">
        <span className="specials-spotlight__title">
          <Sparkles size={15} aria-hidden="true" />
          <span>Chef&apos;s Specials Today</span>
        </span>
        <span className="specials-spotlight__hint">{specials.length} featured</span>
      </div>

      <div className="specials-spotlight__track">
        {specials.map((item) => {
          const qty = cartQuantities[item.id] || 0;
          const cardSummary = (
            <>
              <div className="specials-spotlight__card-top">
                <DietaryBadge type={item.dietary_type} />
                <span className="specials-spotlight__price">
                  {formatCompactPrice(item.price, currency)}
                </span>
              </div>
              <h4 className="specials-spotlight__name">{item.name}</h4>
              <span className="specials-spotlight__cat">{item.categoryName}</span>
            </>
          );

          if (!canOrder) {
            return (
              <button
                key={item.id}
                type="button"
                className="specials-spotlight__card"
                onClick={() => onOpenCategory(item.category)}
              >
                {cardSummary}
              </button>
            );
          }

          return (
            <article
              key={item.id}
              className="specials-spotlight__card specials-spotlight__card--interactive"
            >
              <button
                type="button"
                className="specials-spotlight__card-trigger"
                onClick={() => onOpenCategory(item.category)}
              >
                {cardSummary}
              </button>

              <div className="specials-spotlight__actions">
                <DishQuantityControl
                  item={item}
                  quantity={qty}
                  compact
                  isAddDisabled={isCartLimitReached}
                  onAdd={onAddItem}
                  onDecrease={onDecreaseItem}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default SpecialsSpotlight;
