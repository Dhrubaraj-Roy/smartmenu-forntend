import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import "@/components/Button/styles.css";
import { PLAN_FEATURES, SUBSCRIPTION_PLANS } from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const SubscriptionPage = () => {
  return (
    <BrandedCardLayout maxWidth="54rem">
      <div className="subscription-page__topbar">
        <Link to="/" className="subscription-page__back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <Link to="/staff/login" className="sm-text-link subscription-page__signin-link">
          Already registered? Sign in
        </Link>
      </div>

      <header className="subscription-page__header">
        <span className="sm-badge sm-badge--success">
          <Sparkles size={13} aria-hidden="true" className="subscription-page__badge-icon" />
          Staff Subscription
        </span>
        <h1 className="sm-card-title subscription-page__title">
          Simple Pricing for Your Restaurant
        </h1>
        <p className="sm-card-subtitle subscription-page__subtitle">
          Choose a plan below to get started with your staff portal and live QR table menus.
        </p>
      </header>

      <section className="subscription-plans" aria-label="Subscription plans">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const cardClasses = [
            "subscription-plan-card",
            plan.highlighted ? "subscription-plan-card--highlighted" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div key={plan.id} className={cardClasses}>
              <div className="subscription-plan-card__head">
                <span className="subscription-plan-card__name">{plan.name}</span>
                <span className={plan.highlighted ? "sm-badge sm-badge--success" : "sm-badge"}>
                  {plan.badge}
                </span>
              </div>

              <div className="subscription-plan-card__pricing">
                {plan.originalPrice && (
                  <span
                    className="subscription-plan-card__original-price"
                    aria-label={`Regular annual price ${formatCompactPrice(plan.originalPrice)}`}
                  >
                    {formatCompactPrice(plan.originalPrice)}
                  </span>
                )}
                <div className="subscription-plan-card__price-row">
                  <span className="subscription-plan-card__price">
                    {formatCompactPrice(plan.price)}
                  </span>
                  <span className="subscription-plan-card__cadence">{plan.cadence}</span>
                </div>
                <p className="subscription-plan-card__subtext">{plan.subtext}</p>
              </div>

              <ul className="subscription-plan-card__features">
                {PLAN_FEATURES.map((feature) => (
                  <li key={feature} className="subscription-plan-card__feature">
                    <Check size={15} aria-hidden="true" className="subscription-plan-card__check" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={`/staff/register/contact?plan=${plan.id}`}
                className={`sm-btn sm-btn--full ${
                  plan.highlighted ? "sm-btn--primary" : "sm-btn--outline"
                }`}
              >
                {`Choose ${plan.name}`}
              </Link>
            </div>
          );
        })}
      </section>
    </BrandedCardLayout>
  );
};

export default SubscriptionPage;
