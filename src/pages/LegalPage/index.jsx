import { ArrowLeft, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import "@/components/Button/styles.css";
import { LEGAL_EFFECTIVE_DATE, LEGAL_NAV_LINKS, LEGAL_PAGES } from "@/constants/legalPages";
import { buildSubscriptionContactLinks, SUBSCRIPTION_CONTACT } from "@/constants/subscriptionPlans";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const LegalPage = ({ pageKey }) => {
  const page = LEGAL_PAGES[pageKey] || LEGAL_PAGES.about;
  const { mailtoHref, whatsappHref, telHref } = buildSubscriptionContactLinks({
    subject: `${SUBSCRIPTION_CONTACT.businessName} Support — ${page.title}`,
    message: `Hi ${SUBSCRIPTION_CONTACT.operatorName}, I have a question regarding ${page.title}.`,
  });

  useDocumentTitle(`${page.title} — ${SUBSCRIPTION_CONTACT.businessName}`);

  return (
    <BrandedCardLayout maxWidth="52rem">
      <div className="sm-card-topbar">
        <Link to="/" className="sm-back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <div className="legal-page__top-actions">
          <Link to="/subscription" className="sm-text-link legal-page__nav-link">
            Pricing &amp; Plans
          </Link>
          <Link to="/staff/login" className="sm-text-link legal-page__nav-link">
            Staff Sign In
          </Link>
        </div>
      </div>

      <header className="legal-page__header">
        <span className="sm-badge sm-badge--success legal-page__badge">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>{page.eyebrow}</span>
        </span>
        <h1 className="sm-card-title legal-page__title">{page.title}</h1>
        <p className="legal-page__meta">Last updated: {LEGAL_EFFECTIVE_DATE}</p>
        <p className="sm-card-subtitle legal-page__summary">{page.summary}</p>
      </header>

      <div className="legal-page__body">
        {page.sections.map((section) => (
          <section key={section.heading} className="legal-page__section">
            <h2 className="legal-page__section-title">{section.heading}</h2>

            {section.paragraphs?.map((text, index) => (
              <p key={`${section.heading}-p-${index}`} className="legal-page__text">
                {text}
              </p>
            ))}

            {section.bullets && (
              <ul className="legal-page__list">
                {section.bullets.map((item, index) => (
                  <li key={`${section.heading}-b-${index}`} className="legal-page__list-item">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <aside className="legal-page__contact-box" aria-label="Business and support details">
        <h2 className="legal-page__contact-title">Business &amp; Support Contact</h2>
        <p className="legal-page__contact-entity">
          <strong>{SUBSCRIPTION_CONTACT.businessName}</strong> · Operated by{" "}
          {SUBSCRIPTION_CONTACT.operatorName}
        </p>

        <div className="legal-page__contact-grid">
          <a href={mailtoHref} className="legal-page__contact-item">
            <Mail size={15} aria-hidden="true" />
            <span>{SUBSCRIPTION_CONTACT.email}</span>
          </a>
          <a href={telHref} className="legal-page__contact-item">
            <Phone size={15} aria-hidden="true" />
            <span>{SUBSCRIPTION_CONTACT.phoneDisplay}</span>
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="legal-page__contact-item"
          >
            <MessageCircle size={15} aria-hidden="true" />
            <span>WhatsApp Support</span>
          </a>
          <div className="legal-page__contact-item legal-page__contact-item--full">
            <MapPin size={15} aria-hidden="true" />
            <span>{SUBSCRIPTION_CONTACT.address}</span>
          </div>
        </div>
      </aside>

      <nav className="legal-page__footer-nav" aria-label="Policy and company pages">
        {LEGAL_NAV_LINKS.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            aria-current={item.key === pageKey ? "page" : undefined}
            className={`sm-pill ${item.key === pageKey ? "sm-pill--active" : ""}`}
          >
            {item.label}
          </Link>
        ))}
        <Link to="/subscription/contact" className="sm-pill">
          Contact Us
        </Link>
      </nav>
    </BrandedCardLayout>
  );
};

export default LegalPage;
