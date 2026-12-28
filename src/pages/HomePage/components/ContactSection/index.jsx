import { Check, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { useMemo, useState } from "react";

import "@/components/Button/styles.css";
import ContactDetailsList from "@/components/ContactDetailsList";
import {
  buildSubscriptionContactLinks,
  buildSubscriptionInquiryMessage,
  getSubscriptionPlan,
  NFC_TAG_PRICE,
  SUBSCRIPTION_PLANS,
} from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import "./styles.css";

const ContactSection = ({
  selectedPlanId,
  onSelectPlan,
  includeNfcTag = false,
  onToggleNfcTag = null,
}) => {
  const [restaurantName, setRestaurantName] = useState("");
  const [contactName, setContactName] = useState("");
  const { copiedField, copy } = useCopyToClipboard();

  const selectedPlan = useMemo(() => getSubscriptionPlan(selectedPlanId), [selectedPlanId]);

  const inquiryMessage = useMemo(() => {
    const base = buildSubscriptionInquiryMessage(selectedPlan, { includeNfcTag });
    const extraDetails = [];
    if (restaurantName.trim()) {
      extraDetails.push(`Restaurant: ${restaurantName.trim()}`);
    }
    if (contactName.trim()) {
      extraDetails.push(`Contact: ${contactName.trim()}`);
    }
    if (extraDetails.length === 0) {
      return base;
    }
    return `${base}\n\n${extraDetails.join(" · ")}`;
  }, [contactName, includeNfcTag, restaurantName, selectedPlan]);

  const subject = selectedPlan
    ? `Smart Menu Onboarding — ${selectedPlan.name}`
    : "Smart Menu Onboarding Inquiry";

  const { mailtoHref, whatsappHref, telHref } = buildSubscriptionContactLinks({
    subject,
    message: inquiryMessage,
  });

  return (
    <section id="contact" className="landing-section" aria-labelledby="landing-contact-heading">
      <div className="landing-contact">
        <div className="landing-contact__intro">
          <span className="landing-eyebrow">Get Started &amp; Contact</span>
          <h2 id="landing-contact-heading" className="landing-section__title">
            Ready to put your menu on every table?
          </h2>
          <p className="landing-section__subtitle">
            Pick your preferred plan, enter your restaurant name (optional), and reach out directly
            via WhatsApp, email, or phone. We set up your staff portal and QR menu fast.
          </p>

          <div className="landing-contact__direct">
            <ContactDetailsList
              mailtoHref={mailtoHref}
              telHref={telHref}
              copiedField={copiedField}
              onCopy={copy}
              iconSize={13}
            />
          </div>
        </div>

        <div className="landing-contact__card">
          <div className="landing-contact__field">
            <span className="landing-contact__label">1. Select a subscription plan</span>
            <div className="landing-contact__plan-pills" role="group" aria-label="Choose plan">
              <button
                type="button"
                className={`sm-pill ${!selectedPlanId ? "sm-pill--active" : ""}`}
                onClick={() => onSelectPlan?.("")}
              >
                General
              </button>
              {SUBSCRIPTION_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  className={`sm-pill ${selectedPlanId === plan.id ? "sm-pill--active" : ""}`}
                  onClick={() => onSelectPlan?.(plan.id)}
                >
                  {plan.name}
                </button>
              ))}
              {onToggleNfcTag && (
                <button
                  type="button"
                  aria-pressed={includeNfcTag}
                  className={`sm-pill ${includeNfcTag ? "sm-pill--active" : ""}`}
                  onClick={onToggleNfcTag}
                >
                  + NFC Tag Combo ({formatCompactPrice(NFC_TAG_PRICE)}/tag)
                </button>
              )}
            </div>
          </div>

          <div className="landing-contact__inputs">
            <div className="landing-contact__field">
              <label htmlFor="landing-restaurant-name" className="landing-contact__label">
                2. Restaurant name (optional)
              </label>
              <input
                id="landing-restaurant-name"
                type="text"
                className="landing-contact__input"
                placeholder="e.g. Spice Garden Bistro"
                value={restaurantName}
                onChange={(event) => setRestaurantName(event.target.value)}
              />
            </div>

            <div className="landing-contact__field">
              <label htmlFor="landing-owner-name" className="landing-contact__label">
                Your name &amp; city (optional)
              </label>
              <input
                id="landing-owner-name"
                type="text"
                className="landing-contact__input"
                placeholder="e.g. Aarav · Kolkata"
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
              />
            </div>
          </div>

          <div className="landing-contact__preview">
            <span className="sm-sr-only" aria-live="polite">
              {copiedField === "message" ? "Inquiry message copied to clipboard" : ""}
            </span>
            <div className="landing-contact__preview-head">
              <span className="landing-contact__label">Ready-to-send message</span>
              <button
                type="button"
                className="sm-copy-btn"
                onClick={() => copy("message", inquiryMessage)}
                aria-label={
                  copiedField === "message" ? "Inquiry message copied" : "Copy inquiry message"
                }
              >
                {copiedField === "message" ? (
                  <Check size={13} aria-hidden="true" />
                ) : (
                  <Copy size={13} aria-hidden="true" />
                )}
                <span>{copiedField === "message" ? "Copied" : "Copy message"}</span>
              </button>
            </div>
            <p className="landing-contact__preview-text">{inquiryMessage}</p>
          </div>

          <div className="landing-contact__cta-row">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="sm-btn sm-btn--primary"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
            <a href={mailtoHref} className="sm-btn sm-btn--outline">
              <Mail size={16} aria-hidden="true" />
              <span>Send Email</span>
            </a>
            <a href={telHref} className="sm-btn sm-btn--outline">
              <Phone size={16} aria-hidden="true" />
              <span>Call Now</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
