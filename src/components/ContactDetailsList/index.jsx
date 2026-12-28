import { Check, Copy } from "lucide-react";

import { SUBSCRIPTION_CONTACT } from "@/constants/subscriptionPlans";

const COPY_ANNOUNCEMENTS = {
  email: "Email address copied to clipboard",
  phone: "Phone number copied to clipboard",
};

/**
 * Render shared direct-contact rows (Email, Phone/WhatsApp, Address, and Operator).
 */
const ContactDetailsList = ({
  mailtoHref,
  telHref,
  copiedField,
  onCopy,
  addressLabel = "Address",
  iconSize = 14,
}) => {
  const emailCopied = copiedField === "email";
  const phoneCopied = copiedField === "phone";

  return (
    <>
      <span className="sm-sr-only" aria-live="polite">
        {COPY_ANNOUNCEMENTS[copiedField] || ""}
      </span>

      <div className="sm-detail-row">
        <span className="sm-detail-row__label">Email</span>
        <div className="sm-detail-row__right">
          <a href={mailtoHref} className="sm-text-link sm-detail-row__value">
            {SUBSCRIPTION_CONTACT.email}
          </a>
          <button
            type="button"
            className="sm-copy-btn"
            onClick={() => onCopy("email", SUBSCRIPTION_CONTACT.email)}
            aria-label={emailCopied ? "Email address copied" : "Copy email address"}
          >
            {emailCopied ? (
              <Check size={iconSize} aria-hidden="true" />
            ) : (
              <Copy size={iconSize} aria-hidden="true" />
            )}
            <span>{emailCopied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      <div className="sm-detail-row">
        <span className="sm-detail-row__label">Phone / WhatsApp</span>
        <div className="sm-detail-row__right">
          <a href={telHref} className="sm-text-link sm-detail-row__value">
            {SUBSCRIPTION_CONTACT.phoneDisplay}
          </a>
          <button
            type="button"
            className="sm-copy-btn"
            onClick={() => onCopy("phone", SUBSCRIPTION_CONTACT.phoneE164)}
            aria-label={phoneCopied ? "Phone number copied" : "Copy phone number"}
          >
            {phoneCopied ? (
              <Check size={iconSize} aria-hidden="true" />
            ) : (
              <Copy size={iconSize} aria-hidden="true" />
            )}
            <span>{phoneCopied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      <div className="sm-detail-row">
        <span className="sm-detail-row__label">{addressLabel}</span>
        <div className="sm-detail-row__right">
          <span className="sm-detail-row__value">{SUBSCRIPTION_CONTACT.address}</span>
        </div>
      </div>

      <div className="sm-detail-row">
        <span className="sm-detail-row__label">Operated by</span>
        <div className="sm-detail-row__right">
          <span className="sm-detail-row__value">
            {SUBSCRIPTION_CONTACT.operatorName} ({SUBSCRIPTION_CONTACT.businessName})
          </span>
        </div>
      </div>
    </>
  );
};

export default ContactDetailsList;
