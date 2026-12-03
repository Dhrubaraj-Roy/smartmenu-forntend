import { Sparkles } from "lucide-react";

import DietaryBadge from "@/components/DietaryBadge";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import "./styles.css";

const SpecialsSpotlight = ({ categories, currency, onOpenCategory }) => {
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
        {specials.map((item) => (
          <button
            key={item.id}
            type="button"
            className="specials-spotlight__card"
            onClick={() => onOpenCategory(item.category)}
          >
            <div className="specials-spotlight__card-top">
              <DietaryBadge type={item.dietary_type} />
              <span className="specials-spotlight__price">
                {formatCompactPrice(item.price, currency)}
              </span>
            </div>
            <h4 className="specials-spotlight__name">{item.name}</h4>
            <span className="specials-spotlight__cat">{item.categoryName}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default SpecialsSpotlight;
