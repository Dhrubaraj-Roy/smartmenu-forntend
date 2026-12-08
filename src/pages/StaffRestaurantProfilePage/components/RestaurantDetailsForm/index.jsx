import { useMemo, useState } from "react";

import Button from "@/components/Button";
import Input from "@/components/Input";
import { updateStaffRestaurant } from "@/services/menu";
import "./styles.css";

const CURRENCY_OPTIONS = [
  { code: "INR", label: "INR — Indian Rupee (₹)" },
  { code: "USD", label: "USD — US Dollar ($)" },
  { code: "EUR", label: "EUR — Euro (€)" },
  { code: "GBP", label: "GBP — British Pound (£)" },
  { code: "AED", label: "AED — UAE Dirham" },
  { code: "SGD", label: "SGD — Singapore Dollar" },
  { code: "CAD", label: "CAD — Canadian Dollar" },
  { code: "AUD", label: "AUD — Australian Dollar" },
  { code: "JPY", label: "JPY — Japanese Yen (¥)" },
];

const RestaurantDetailsForm = ({ restaurant, onRestaurantUpdated }) => {
  const [description, setDescription] = useState(restaurant?.description ?? "");
  const [currency, setCurrency] = useState(restaurant?.currency || "INR");
  const [bannerAlt, setBannerAlt] = useState(restaurant?.banner_alt ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const currencyChoices = useMemo(() => {
    const current = (restaurant?.currency || "INR").toUpperCase();
    if (CURRENCY_OPTIONS.some((option) => option.code === current)) {
      return CURRENCY_OPTIONS;
    }
    return [{ code: current, label: `${current} — Custom currency` }, ...CURRENCY_OPTIONS];
  }, [restaurant?.currency]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setSuccessMessage("");
    setIsSaving(true);

    try {
      await updateStaffRestaurant(restaurant.id, {
        description: description.trim(),
        currency: currency.trim().toUpperCase(),
        banner_alt: bannerAlt.trim(),
      });
      await onRestaurantUpdated();
      setSuccessMessage("Restaurant profile updated successfully.");
    } catch (error) {
      const serverFields = error?.fieldErrors || {};
      const hasFieldErrors = Object.keys(serverFields).length > 0;
      setErrors({
        ...serverFields,
        form: hasFieldErrors ? "" : error?.message || "Could not update restaurant profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section
      className="sm-card restaurant-details-card"
      aria-labelledby="restaurant-details-heading"
    >
      <div>
        <h2 id="restaurant-details-heading" className="restaurant-section__title">
          Restaurant Details
        </h2>
        <p className="sm-card-subtitle">
          Update the restaurant description, menu currency, and banner description shown to
          customers.
        </p>
      </div>

      <dl className="restaurant-readonly-grid">
        <div>
          <dt>Restaurant name</dt>
          <dd>{restaurant.name}</dd>
        </div>
        <div>
          <dt>Customer menu link</dt>
          <dd>
            <code>/menu/{restaurant.slug}</code>
          </dd>
        </div>
      </dl>
      <p className="restaurant-readonly-note">
        Restaurant name and menu link are locked here so printed table QR cards continue working.
      </p>

      {successMessage && (
        <div className="sm-alert-success" role="status">
          {successMessage}
        </div>
      )}
      {errors.form && (
        <div className="sm-alert-error" role="alert">
          {errors.form}
        </div>
      )}

      <form className="restaurant-details-form" onSubmit={handleSubmit} noValidate>
        <div className="sm-field">
          <label className="sm-field__label" htmlFor="restaurant-description">
            Description
          </label>
          <textarea
            id="restaurant-description"
            className="sm-field__input restaurant-details-form__textarea"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe your cuisine, kitchen specialties, or dining vibe…"
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && <p className="sm-field__error">{errors.description}</p>}
        </div>

        <div className="restaurant-details-form__row">
          <div className="sm-field">
            <label className="sm-field__label" htmlFor="restaurant-currency">
              Currency
            </label>
            <select
              id="restaurant-currency"
              className="sm-field__input"
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
              aria-invalid={Boolean(errors.currency)}
            >
              {currencyChoices.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.currency && <p className="sm-field__error">{errors.currency}</p>}
          </div>

          <Input
            id="restaurant-banner-alt"
            label="Banner alt text"
            value={bannerAlt}
            onChange={(event) => setBannerAlt(event.target.value)}
            placeholder="e.g. Hand-painted cafe wall mural"
            error={errors.banner_alt}
          />
        </div>

        <div>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving…" : "Save details"}
          </Button>
        </div>
      </form>
    </section>
  );
};

export default RestaurantDetailsForm;
