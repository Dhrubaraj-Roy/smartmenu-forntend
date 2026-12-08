import { ArrowLeft, Check, Copy, Mail, MessageCircle, Phone, Wrench } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import "@/components/Button/styles.css";
import {
  buildSubscriptionContactLinks,
  buildSubscriptionInquiryMessage,
  getSubscriptionPlan,
  resolveSubscriptionBackTarget,
  SUBSCRIPTION_CONTACT,
} from "@/constants/subscriptionPlans";
import useAuth from "@/hooks/useAuth";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const SubscriptionContactPage = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [copiedField, setCopiedField] = useState("");
  const backTarget = resolveSubscriptionBackTarget({
    locationState: location.state,
    isAuthenticated,
  });
  const plansRoute = location.pathname.startsWith("/subscription")
    ? "/subscription"
    : "/staff/register";

  const selectedPlan = getSubscriptionPlan(searchParams.get("plan"));
  const [includeNfcTag, setIncludeNfcTag] = useState(searchParams.get("nfc") === "1");
  const inquiryMessage = buildSubscriptionInquiryMessage(selectedPlan, { includeNfcTag });
  const subject = selectedPlan
    ? `Smart Menu Staff Registration — ${selectedPlan.name}`
    : "Smart Menu Staff Registration";

  const { mailtoHref, whatsappHref, telHref } = buildSubscriptionContactLinks({
    subject,
    message: inquiryMessage,
  });

  const handleCopy = async (field, value) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? "" : current));
      }, 2000);
    } catch {
      setCopiedField("");
    }
  };

  return (
    <BrandedCardLayout maxWidth="38rem">
      <div className="subscription-contact-page__topbar">
        <Link
          to={plansRoute}
          state={location.state}
          className="subscription-contact-page__back-link"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Plans</span>
        </Link>
        <Link
          to={backTarget.isMenuFlow || backTarget.isStaffFlow ? backTarget.to : "/staff/login"}
          className="sm-text-link subscription-contact-page__signin-link"
        >
          {backTarget.isMenuFlow || backTarget.isStaffFlow ? backTarget.label : "Staff Sign In"}
        </Link>
      </div>

      <header className="subscription-contact-page__header">
        <span className="sm-badge subscription-contact-page__status-badge">
          <Wrench size={13} aria-hidden="true" />
          <span>Under Construction</span>
        </span>
        <h1 className="sm-card-title subscription-contact-page__title">This page is being built</h1>
        <p className="sm-card-subtitle">
          Online staff registration and payment checkout are currently being built. For now, please
          reach out using the contact info below to activate your account.
        </p>
      </header>

      {selectedPlan && (
        <div className="subscription-contact-page__plan-pill">
          <div>
            <span className="subscription-contact-page__plan-label">Selected Plan</span>
            <p className="subscription-contact-page__plan-value">{selectedPlan.summaryLabel}</p>
          </div>
          <Link
            to={plansRoute}
            state={location.state}
            className="sm-text-link subscription-contact-page__change-link"
          >
            Change plan
          </Link>
        </div>
      )}

      <div className="subscription-contact-page__plan-pill">
        <div>
          <span className="subscription-contact-page__plan-label">Hardware Add-On</span>
          <p className="subscription-contact-page__plan-value">
            QR + NFC Table Tag Combo (₹50 / tag)
          </p>
        </div>
        <button
          type="button"
          aria-pressed={includeNfcTag}
          className={`sm-btn ${includeNfcTag ? "sm-btn--primary" : "sm-btn--outline"}`}
          onClick={() => setIncludeNfcTag((prev) => !prev)}
        >
          {includeNfcTag ? "NFC Included ✓" : "+ Add NFC Tag"}
        </button>
      </div>

      <section
        className="subscription-contact-page__panel"
        aria-labelledby="contact-activation-heading"
      >
        <h2 id="contact-activation-heading" className="subscription-contact-page__panel-title">
          Contact Us to Register
        </h2>
        <p className="subscription-contact-page__panel-desc">
          Message, email, or call us directly and we will set up your restaurant staff portal right
          away.
        </p>

        <div className="subscription-contact-page__actions">
          <a href={mailtoHref} className="sm-btn sm-btn--primary">
            <Mail size={16} aria-hidden="true" />
            <span>Email Us</span>
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="sm-btn sm-btn--whatsapp"
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <a href={telHref} className="sm-btn sm-btn--outline">
            <Phone size={16} aria-hidden="true" />
            <span>Call {SUBSCRIPTION_CONTACT.phoneDisplay}</span>
          </a>
        </div>

        <div className="subscription-contact-page__details">
          <div className="subscription-contact-page__detail-row">
            <span className="subscription-contact-page__detail-label">Email</span>
            <div className="subscription-contact-page__detail-right">
              <a href={mailtoHref} className="sm-text-link subscription-contact-page__detail-value">
                {SUBSCRIPTION_CONTACT.email}
              </a>
              <button
                type="button"
                className="subscription-contact-page__copy-btn"
                onClick={() => handleCopy("email", SUBSCRIPTION_CONTACT.email)}
                aria-label="Copy email address"
              >
                {copiedField === "email" ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
                <span>{copiedField === "email" ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <div className="subscription-contact-page__detail-row">
            <span className="subscription-contact-page__detail-label">Phone / WhatsApp</span>
            <div className="subscription-contact-page__detail-right">
              <a href={telHref} className="sm-text-link subscription-contact-page__detail-value">
                {SUBSCRIPTION_CONTACT.phoneDisplay}
              </a>
              <button
                type="button"
                className="subscription-contact-page__copy-btn"
                onClick={() => handleCopy("phone", SUBSCRIPTION_CONTACT.phoneE164)}
                aria-label="Copy phone number"
              >
                {copiedField === "phone" ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
                <span>{copiedField === "phone" ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </BrandedCardLayout>
  );
};

export default SubscriptionContactPage;
