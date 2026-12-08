import { Link, useLocation } from "react-router-dom";

/**
 * Shared inline upgrade / plan-limit status banner with return-route link state.
 */
const PlanLimitNotice = ({
  notice,
  fallbackMessage = "",
  ctaLabel = "",
  fallbackCtaLabel = "Subscribe to Pro Plan",
}) => {
  const location = useLocation();
  const message = notice?.message || fallbackMessage;

  if (!message) {
    return null;
  }

  return (
    <div className="sm-limit-notice" role="status">
      <span>{message}</span>{" "}
      <Link
        to="/subscription"
        state={{ from: `${location.pathname}${location.search}` }}
        className="sm-text-link"
      >
        {ctaLabel || notice?.ctaLabel || fallbackCtaLabel}
      </Link>
    </div>
  );
};

export default PlanLimitNotice;
