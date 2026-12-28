import { ArrowLeft, Check, Sparkles, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import "@/components/Button/styles.css";
import NfcComboBanner from "@/components/NfcComboBanner";
import {
  resolveSubscriptionBackTarget,
  SUBSCRIPTION_CONTACT,
  SUBSCRIPTION_PLANS,
} from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import useAuth from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const SubscriptionPage = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  useDocumentTitle(`Subscription Plans — ${SUBSCRIPTION_CONTACT.businessName}`);
  const backTarget = resolveSubscriptionBackTarget({
    locationState: location.state,
    isAuthenticated,
  });
  const contactBase = location.pathname.startsWith("/subscription")
    ? "/subscription/contact"
    : "/staff/register/contact";
  const isReturningToWorkspace = backTarget.isStaffFlow || backTarget.isMenuFlow;

  return (
    <BrandedCardLayout maxWidth="68rem">
      <div className="sm-card-topbar">
        <Link to={backTarget.to} className="sm-back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{backTarget.label}</span>
        </Link>
        {!isReturningToWorkspace && (
          <Link to="/staff/login" className="sm-text-link subscription-page__signin-link">
            Already registered? Sign in
          </Link>
        )}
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
          Start with a <strong>30-day free Pro Plan trial</strong>, or stay on our Free Plan
          forever—upgrade anytime for custom restaurant branding and white-label menus.
        </p>
      </header>

      <section className="subscription-plans" aria-label="Subscription plans">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const cardClasses = [
            "subscription-plan-card",
            !plan.isPaid ? "subscription-plan-card--free" : "",
            plan.highlighted ? "subscription-plan-card--highlighted" : "",
          ]
            .filter(Boolean)
            .join(" ");

          const showFreeReturnCta = !plan.isPaid && backTarget.isStaffFlow;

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
                {plan.features.map((feature) => (
                  <li
                    key={feature.label}
                    className={[
                      "subscription-plan-card__feature",
                      !feature.included ? "subscription-plan-card__feature--excluded" : "",
                      feature.included && feature.isUpgrade
                        ? "subscription-plan-card__feature--upgrade"
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {feature.included ? (
                      <Check
                        size={15}
                        aria-hidden="true"
                        className="subscription-plan-card__check"
                      />
                    ) : (
                      <X size={15} aria-hidden="true" className="subscription-plan-card__cross" />
                    )}
                    <span>
                      {feature.label}
                      {!feature.included && (
                        <span className="subscription-plan-card__sr-only"> (not included)</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              {showFreeReturnCta ? (
                <Link to={backTarget.to} className="sm-btn sm-btn--outline sm-btn--full">
                  Current Plan · Go Back
                </Link>
              ) : (
                <Link
                  to={`${contactBase}?plan=${plan.id}`}
                  state={location.state}
                  className={`sm-btn sm-btn--full ${
                    plan.highlighted ? "sm-btn--primary" : "sm-btn--outline"
                  }`}
                >
                  {`Choose ${plan.name}`}
                </Link>
              )}
            </div>
          );
        })}
      </section>

      <NfcComboBanner contactHref={`${contactBase}?nfc=1`} linkState={location.state} />
    </BrandedCardLayout>
  );
};

export default SubscriptionPage;
