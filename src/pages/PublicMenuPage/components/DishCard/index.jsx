import { Sparkles } from "lucide-react";

import DietaryBadge from "@/components/DietaryBadge";
import { formatPrice } from "@/helpers/formatCurrency";
import DishQuantityControl from "@/pages/PublicMenuPage/components/DishQuantityControl";
import "./styles.css";

const DishCard = ({
  item,
  currency,
  canOrder = false,
  quantityInCart = 0,
  isCartLimitReached = false,
  onAdd,
  onDecrease,
}) => {
  const isUnavailable = item.is_available_today === false;
  const showOrderControls = canOrder && !isUnavailable;

  return (
    <article className={`dish-card ${isUnavailable ? "dish-card--unavailable" : ""}`.trim()}>
      <div className="dish-card__main">
        <div className="dish-card__meta">
          <DietaryBadge type={item.dietary_type} />
          {item.is_special && (
            <span className="dish-card__special">
              <Sparkles size={12} aria-hidden="true" />
              <span>Chef&apos;s Special</span>
            </span>
          )}
          {isUnavailable && <span className="dish-card__status">Unavailable today</span>}
        </div>

        <h4 className="dish-card__name">{item.name}</h4>
        {item.description && <p className="dish-card__description">{item.description}</p>}
      </div>

      <div className="dish-card__aside">
        <div className="dish-card__price">{formatPrice(item.price, currency)}</div>
        {showOrderControls && (
          <DishQuantityControl
            item={item}
            quantity={quantityInCart}
            isAddDisabled={isCartLimitReached}
            onAdd={onAdd}
            onDecrease={onDecrease}
          />
        )}
      </div>
    </article>
  );
};

export default DishCard;
