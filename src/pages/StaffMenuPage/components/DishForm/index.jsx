import { useState } from "react";

import Button from "@/components/Button";
import Input from "@/components/Input";
import { DIETARY_LABELS, DIETARY_TYPES } from "@/constants/dietaryTypes";
import "./styles.css";

const DIETARY_CHOICES = [
  DIETARY_TYPES.VEG,
  DIETARY_TYPES.NON_VEG,
  DIETARY_TYPES.VEGAN,
  DIETARY_TYPES.EGG,
];

const DishForm = ({
  categories,
  currency,
  initialItem = null,
  defaultCategoryId = "",
  isSubmitting,
  onSubmit,
  onCancel,
}) => {
  const isEditMode = Boolean(initialItem);

  const [categoryId, setCategoryId] = useState(() =>
    String(initialItem?.category ?? defaultCategoryId ?? categories[0]?.id ?? "")
  );
  const [name, setName] = useState(initialItem?.name ?? "");
  const [price, setPrice] = useState(
    initialItem?.price !== undefined ? String(initialItem.price) : ""
  );
  const [dietaryType, setDietaryType] = useState(initialItem?.dietary_type ?? DIETARY_TYPES.VEG);
  const [displayOrder, setDisplayOrder] = useState(
    initialItem?.display_order !== undefined ? String(initialItem.display_order) : "0"
  );
  const [description, setDescription] = useState(initialItem?.description ?? "");
  const [isAvailableToday, setIsAvailableToday] = useState(initialItem?.is_available_today ?? true);
  const [isSpecial, setIsSpecial] = useState(initialItem?.is_special ?? false);
  const [isActive, setIsActive] = useState(initialItem?.is_active ?? true);
  const [errors, setErrors] = useState({});

  const validateClient = () => {
    const nextErrors = {};
    if (!categoryId) {
      nextErrors.category = "Select a category.";
    }
    if (!name.trim()) {
      nextErrors.name = "Dish name is required.";
    }
    const numericPrice = Number(price);
    if (price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      nextErrors.price = "Enter a valid non-negative price.";
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setErrors({});
    try {
      await onSubmit({
        category: Number(categoryId),
        name: name.trim(),
        price: Number(price).toFixed(2),
        dietary_type: dietaryType,
        display_order: Number(displayOrder) || 0,
        description: description.trim(),
        is_available_today: isAvailableToday,
        is_special: isSpecial,
        is_active: isActive,
      });
    } catch (error) {
      const serverFields = error?.fieldErrors || {};
      const hasFieldErrors = Object.keys(serverFields).length > 0;
      setErrors({
        ...serverFields,
        form: hasFieldErrors ? "" : error?.message || "Could not save dish.",
      });
    }
  };

  return (
    <form className="dish-form" onSubmit={handleSubmit} noValidate>
      <div className="dish-form__head">
        <h3 className="dish-form__title">
          {isEditMode ? `Edit "${initialItem.name}"` : "New Dish"}
        </h3>
      </div>

      {errors.form && (
        <div className="sm-alert-error" role="alert">
          {errors.form}
        </div>
      )}

      <div className="dish-form__grid">
        <div className="sm-field">
          <label className="sm-field__label" htmlFor="dish-category">
            Category
          </label>
          <select
            id="dish-category"
            className="sm-field__input"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Select category…</option>
            {categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.category && <p className="sm-field__error">{errors.category}</p>}
        </div>

        <Input
          id="dish-name"
          label="Dish name"
          placeholder="e.g. Paneer Tikka"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
        />

        <Input
          id="dish-price"
          label={`Price (${currency})`}
          type="number"
          step="0.01"
          min="0"
          placeholder="240.00"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          error={errors.price}
        />

        <div className="sm-field">
          <label className="sm-field__label" htmlFor="dish-dietary">
            Dietary type
          </label>
          <select
            id="dish-dietary"
            className="sm-field__input"
            value={dietaryType}
            onChange={(event) => setDietaryType(event.target.value)}
          >
            {DIETARY_CHOICES.map((choice) => (
              <option key={choice} value={choice}>
                {DIETARY_LABELS[choice]}
              </option>
            ))}
          </select>
          {errors.dietary_type && <p className="sm-field__error">{errors.dietary_type}</p>}
        </div>

        <Input
          id="dish-order"
          label="Display order"
          type="number"
          min="0"
          value={displayOrder}
          onChange={(event) => setDisplayOrder(event.target.value)}
          error={errors.display_order}
        />
      </div>

      <div className="sm-field">
        <label className="sm-field__label" htmlFor="dish-description">
          Description
        </label>
        <textarea
          id="dish-description"
          className="sm-field__input dish-form__textarea"
          rows={2}
          placeholder="Short description of ingredients or preparation…"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        {errors.description && <p className="sm-field__error">{errors.description}</p>}
      </div>

      <div className="dish-form__toggles">
        <label className="dish-form__checkbox">
          <input
            type="checkbox"
            checked={isAvailableToday}
            onChange={(event) => setIsAvailableToday(event.target.checked)}
          />
          <span>Available today</span>
        </label>

        <label className="dish-form__checkbox">
          <input
            type="checkbox"
            checked={isSpecial}
            onChange={(event) => setIsSpecial(event.target.checked)}
          />
          <span>Chef&apos;s Special</span>
        </label>

        <label className="dish-form__checkbox">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
          <span>Active on menu</span>
        </label>
      </div>

      <div className="dish-form__actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : isEditMode ? "Save changes" : "Create dish"}
        </Button>
        <Button variant="ghost" disabled={isSubmitting} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default DishForm;
