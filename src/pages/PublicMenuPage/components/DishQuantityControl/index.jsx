import { Minus, Plus } from "lucide-react";

import "./styles.css";

const DishQuantityControl = ({
  item,
  quantity = 0,
  onAdd,
  onDecrease,
  compact = false,
  isAddDisabled = false,
  mode = "auto",
}) => {
  const iconSize = compact ? 13 : 14;
  const showStepper = mode === "stepper" || quantity > 0;

  if (showStepper) {
    return (
      <div className="dish-qty-stepper" aria-label={`Quantity for ${item.name}`}>
        <button
          type="button"
          className="dish-qty-step-btn"
          onClick={() => onDecrease?.(item)}
          aria-label={`Remove one ${item.name}`}
        >
          <Minus size={iconSize} aria-hidden="true" />
        </button>
        <span className="dish-qty-step-qty">{quantity}</span>
        <button
          type="button"
          className="dish-qty-step-btn"
          disabled={isAddDisabled}
          onClick={() => onAdd?.(item)}
          aria-label={`Add one more ${item.name}`}
          title={isAddDisabled ? "Maximum 50 dishes per order reached" : undefined}
        >
          <Plus size={iconSize} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="dish-qty-add-btn"
      disabled={isAddDisabled}
      onClick={() => onAdd?.(item)}
      aria-label={`Add ${item.name} to table order`}
      title={isAddDisabled ? "Maximum 50 dishes per order reached" : undefined}
    >
      <Plus size={iconSize} aria-hidden="true" />
      <span>Add</span>
    </button>
  );
};

export default DishQuantityControl;
