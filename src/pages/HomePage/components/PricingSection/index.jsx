import { ArrowUpRight, Check, X } from "lucide-react";
import { Link } from "react-router-dom";

import "@/components/Button/styles.css";
import NfcComboBanner from "@/components/NfcComboBanner";
import { SUBSCRIPTION_PLANS } from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import "./styles.css";

const PricingSection = ({
  selectedPlanId,
  onSelectPlan,
  includeNfcTag = false,
  onSelectNfc = null,
}) => {
  return (
    <section id="pricing" className="landing-section" aria-labelledby="landing-pricing-heading">
      <div className="landing-section__head">
        <span className="landing-eyebrow">Pricing</span>
        <h2 id="landing-pricing-heading" className="landing-section__title">
          Simple plans built for real kitchens
        </h2>
        <p className="landing-section__subtitle">
          Start with a <strong>30-day free Pro Plan trial</strong> or stay on the Free Plan
          forever—custom restaurant branding and white-label menus included in Pro.
        </p>
      </div>

      <div className="landing-pricing-grid">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isSelectedForContact = selectedPlanId === plan.id;
          const cardClasses = [
            "landing-plan",
            !plan.isPaid ? "landing-plan--free" : "",
            plan.highlighted ? "landing-plan--highlighted" : "",
            isSelectedForContact ? "landing-plan--selected" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <article key={plan.id} className={cardClasses}>
              <div className="landing-plan__head">
                <h3 className="landing-plan__name">{plan.name}</h3>
                <span className={plan.highlighted ? "sm-badge sm-badge--success" : "sm-badge"}>
                  {plan.badge}
                </span>
              </div>

              <div className="landing-plan__pricing">
                {plan.originalPrice ? (
                  <span
                    className="landing-plan__original-price"
                    aria-label={`Regular annual price ${formatCompactPrice(plan.originalPrice)}`}
                  >
                    {formatCompactPrice(plan.originalPrice)}
                  </span>
                ) : (
                  <span className="landing-plan__price-spacer" aria-hidden="true" />
                )}

                <div className="landing-plan__price-row">
                  <span className="landing-plan__price">{formatCompactPrice(plan.price)}</span>
                  <span className="landing-plan__cadence">{plan.cadence}</span>
                </div>
                <p className="landing-plan__subtext">{plan.subtext}</p>
              </div>

              <ul className="landing-plan__features">
                {plan.features.map((feature) => (
                  <li
                    key={feature.label}
                    className={[
                      "landing-plan__feature",
                      !feature.included ? "landing-plan__feature--excluded" : "",
                      feature.included && feature.isUpgrade ? "landing-plan__feature--upgrade" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {feature.included ? (
                      <Check size={15} aria-hidden="true" className="landing-plan__check" />
                    ) : (
                      <X size={15} aria-hidden="true" className="landing-plan__cross" />
                    )}
                    <span>
                      {feature.label}
                      {!feature.included && (
                        <span className="landing-sr-only"> (not included)</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="landing-plan__actions">
                <Link
                  to={`/staff/register/contact?plan=${plan.id}`}
                  className={`sm-btn sm-btn--full ${
                    plan.highlighted ? "sm-btn--primary" : "sm-btn--outline"
                  }`}
                >
                  <span>{`Choose ${plan.name}`}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  className="landing-plan__inquire-btn"
                  onClick={() => onSelectPlan?.(plan.id)}
                >
                  {isSelectedForContact ? "Selected in contact form ↓" : "Inquire directly below"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <NfcComboBanner isSelected={includeNfcTag} onRequestNfc={onSelectNfc} />
    </section>
  );
};

export default PricingSection;
