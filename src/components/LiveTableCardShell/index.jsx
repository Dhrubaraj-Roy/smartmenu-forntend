import "./styles.css";

/**
 * Shared branded table-card container used by both QR tent cards and NFC tap cards.
 */
const LiveTableCardShell = ({
  className = "",
  compact = false,
  ariaLabel,
  eyebrow,
  headline,
  restaurantName,
  tableLabel = "",
  ctaIcon = null,
  ctaText,
  ctaTone = "neutral",
  displayUrl = "",
  children,
}) => {
  return (
    <div
      className={`live-table-card ${compact ? "live-table-card--compact" : ""} ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="live-table-card__top-bar" aria-hidden="true" />

      <div className="live-table-card__header">
        <p className="live-table-card__eyebrow">{eyebrow}</p>
        <h3 className="live-table-card__headline">{headline}</h3>
        <span className="live-table-card__divider" aria-hidden="true" />
      </div>

      <div className="live-table-card__pill">
        <span className="live-table-card__live-dot" aria-hidden="true" />
        <span className="live-table-card__brand">{restaurantName}</span>
      </div>

      {tableLabel.trim() && <div className="live-table-card__table">{tableLabel.trim()}</div>}

      {children}

      <p
        className={`live-table-card__cta ${
          ctaTone === "emerald" ? "live-table-card__cta--emerald" : ""
        }`.trim()}
      >
        {ctaIcon}
        <span>{ctaText}</span>
      </p>

      {displayUrl && <p className="live-table-card__url">{displayUrl}</p>}
    </div>
  );
};

export default LiveTableCardShell;
