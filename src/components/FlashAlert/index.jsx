import { AlertCircle, ArrowUpRight, X } from "lucide-react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import "./styles.css";

/**
 * Floating viewport-top flash alert rendered via portal so errors remain visible
 * even when modals are open or the page is scrolled.
 */
const FlashAlert = ({
  message,
  flashKey = 0,
  actionTo = "",
  actionLabel = "",
  actionState = undefined,
  onDismiss,
}) => {
  if (!message) {
    return null;
  }

  const content = (
    <div key={flashKey} className="flash-alert-wrap" role="alert" aria-live="assertive">
      <div className="flash-alert">
        <div className="flash-alert__lead">
          <AlertCircle size={18} className="flash-alert__icon" aria-hidden="true" />
          <div className="flash-alert__body">
            <p className="flash-alert__message">{message}</p>
            {actionTo && actionLabel && (
              <Link to={actionTo} state={actionState} className="flash-alert__cta">
                <span>{actionLabel}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        <button
          type="button"
          className="flash-alert__dismiss"
          onClick={onDismiss}
          aria-label="Dismiss alert"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  if (typeof document === "undefined") {
    return content;
  }

  return createPortal(content, document.body);
};

export default FlashAlert;
