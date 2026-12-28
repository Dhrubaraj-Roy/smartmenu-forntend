import { ArrowLeft, Mail, MessageCircle, Phone, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import "@/components/Button/styles.css";
import ContactDetailsList from "@/components/ContactDetailsList";
import { LEGAL_NAV_LINKS } from "@/constants/legalPages";
import {
  buildSubscriptionContactLinks,
  buildSubscriptionInquiryMessage,
  getSubscriptionPlan,
  NFC_TAG_PRICE,
  resolveSubscriptionBackTarget,
  SUBSCRIPTION_CONTACT,
} from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import useAuth from "@/hooks/useAuth";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const SubscriptionContactPage = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { copiedField, copy } = useCopyToClipboard();
  useDocumentTitle(`Activate Your Account — ${SUBSCRIPTION_CONTACT.businessName}`);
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

  return (
    <BrandedCardLayout maxWidth="38rem">
      <div className="sm-card-topbar">
        <Link to={plansRoute} state={location.state} className="sm-back-link">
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
        <span className="sm-badge sm-badge--success subscription-contact-page__status-badge">
          <Sparkles size={13} aria-hidden="true" />
          <span>Guided Onboarding</span>
        </span>
        <h1 className="sm-card-title subscription-contact-page__title">
          Activate Your Smart Menu Account
        </h1>
        <p className="sm-card-subtitle">
          Confirm your selected plan below and reach out via WhatsApp, email, or phone. We set up
          your restaurant staff portal, printable table QR codes, and 30-day free Pro trial right
          away.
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
            QR + NFC Table Tag Combo ({formatCompactPrice(NFC_TAG_PRICE)} / tag)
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
          <ContactDetailsList
            mailtoHref={mailtoHref}
            telHref={telHref}
            copiedField={copiedField}
            onCopy={copy}
            addressLabel="Business Address"
          />
        </div>
      </section>

      <nav className="subscription-contact-page__legal-links" aria-label="Policies">
        {LEGAL_NAV_LINKS.map((item) => (
          <Link key={item.key} to={item.to} className="sm-text-link">
            {item.shortLabel || item.label}
          </Link>
        ))}
      </nav>
    </BrandedCardLayout>
  );
};

export default SubscriptionContactPage;
