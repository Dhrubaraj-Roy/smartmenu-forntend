import {
  Palette,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  SmartphoneNfc,
  UserPlus,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import "@/components/Button/styles.css";
import ThemeToggle from "@/components/ThemeToggle";
import { formatAppVersion } from "@/helpers/version";
import ContactSection from "./components/ContactSection";
import HeroShowcase from "./components/HeroShowcase";
import NfcSection from "./components/NfcSection";
import PricingSection from "./components/PricingSection";
import "./styles.css";

const FEATURES = [
  {
    icon: QrCode,
    title: "Live Table QR Menus",
    description:
      "Diners scan once to browse Available Today first and All Dishes below—with dietary, special, and instant search filters.",
  },
  {
    icon: Zap,
    title: "1-Tap Availability Control",
    description:
      "Kitchen or floor staff flip sold-out items on or off in seconds, individually or in bulk, from any phone or laptop.",
  },
  {
    icon: SmartphoneNfc,
    title: "Tap-to-Open NFC Table Tags",
    description:
      "Add pre-programmed NFC tags at just ₹50/tag so guests tap their phone to open your menu with no camera or app needed. Contact us to order NFC tags.",
  },
  {
    icon: Palette,
    title: "Custom Restaurant Branding",
    description:
      "Upgrade to add your own dish & category photography, restaurant logo, custom banner, and white-label presentation.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Choose a plan & register",
    description:
      "Start on the Free plan or pick Monthly/Yearly below, then send your restaurant details via WhatsApp, email, or phone.",
  },
  {
    step: "02",
    title: "Add dishes, QR & NFC tags",
    description:
      "Sign in to your Staff Portal to organize categories, print table QR cards, or contact us to add ₹50 NFC tags for instant tap-to-open tables.",
  },
  {
    step: "03",
    title: "Update availability live",
    description:
      "Toggle daily specials or sold-out items before guests order—no static PDFs, no reprinting.",
  },
];

const HomePage = () => {
  const [selectedPlanId, setSelectedPlanId] = useState("yearly");
  const [includeNfcTag, setIncludeNfcTag] = useState(false);

  const scrollToContact = () => {
    const contactEl = document.getElementById("contact");
    if (contactEl && typeof contactEl.scrollIntoView === "function") {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectPlanForInquiry = (planId) => {
    setSelectedPlanId(planId);
    scrollToContact();
  };

  const handleSelectNfcForInquiry = () => {
    setIncludeNfcTag(true);
    scrollToContact();
  };

  return (
    <div className="landing-page">
      <a href="#landing-main" className="sm-skip-link">
        Skip to content
      </a>

      <header className="landing-nav">
        <div className="landing-nav__inner">
          <Link to="/" className="landing-nav__brand">
            <span className="landing-nav__mark" aria-hidden="true">
              <QrCode size={16} />
            </span>
            <span className="landing-nav__wordmark">Smart Menu</span>
          </Link>

          <nav className="landing-nav__links" aria-label="Landing navigation">
            <a href="#features" className="landing-nav__link">
              Features
            </a>
            <a href="#how-it-works" className="landing-nav__link">
              How it works
            </a>
            <a href="#nfc" className="landing-nav__link">
              NFC Tags
            </a>
            <a href="#pricing" className="landing-nav__link">
              Pricing
            </a>
            <a href="#contact" className="landing-nav__link">
              Contact
            </a>
          </nav>

          <div className="landing-nav__actions">
            <ThemeToggle compact />
            <Link to="/staff/login" className="landing-nav__signin">
              Sign in
            </Link>
            <a href="#pricing" className="sm-btn sm-btn--primary landing-nav__cta">
              Choose Plan
            </a>
          </div>
        </div>
      </header>

      <main id="landing-main" className="landing-main">
        <section className="landing-hero" aria-labelledby="landing-hero-heading">
          <div className="landing-hero__copy">
            <span className="landing-hero__pill">
              <span className="landing-hero__pill-dot" aria-hidden="true" />
              <SlidersHorizontal size={13} aria-hidden="true" />
              <span>Show Dishes Available Right Now · QR &amp; NFC</span>
            </span>

            <h1 id="landing-hero-heading" className="landing-hero__title">
              Menus that update as fast as your kitchen.
            </h1>

            <div className="landing-hero__goal">
              <Zap size={15} className="landing-hero__goal-icon" aria-hidden="true" />
              <span>
                Core Promise: Show guests <strong>only what&apos;s cooking right now</strong> — hide
                sold-out dishes in 1 tap.
              </span>
            </div>

            <p className="landing-hero__subtitle">
              Customers scan a table QR code or tap an NFC tag to open your restaurant&apos;s live
              menu link and see{" "}
              <strong className="landing-hero__highlight">dishes available right now</strong>—no app
              installs, no zooming PDFs. Restaurant staff sign in from any phone to toggle
              availability and open or close service in seconds.
            </p>

            <div className="landing-hero__actions">
              <Link to="/staff/register" className="sm-btn sm-btn--primary">
                <UserPlus size={16} aria-hidden="true" />
                <span>Register Staff</span>
              </Link>
              <Link to="/staff/login" className="sm-btn sm-btn--secondary">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Staff Portal Sign In</span>
              </Link>
              <Link to="/menu/demo-restaurant" className="sm-btn sm-btn--outline">
                <QrCode size={16} aria-hidden="true" />
                <span>Preview Demo Live Menu</span>
              </Link>
            </div>

            <ul className="landing-hero__meta" aria-label="Platform highlights">
              <li>Zero app install for guests</li>
              <li>QR + NFC tag combo at ₹50/tag</li>
              <li>Free starter plan included</li>
            </ul>
          </div>

          <div className="landing-hero__demo">
            <HeroShowcase />
          </div>
        </section>

        <section
          id="features"
          className="landing-section"
          aria-labelledby="landing-features-heading"
        >
          <div className="landing-section__head">
            <span className="landing-eyebrow">Capabilities</span>
            <h2 id="landing-features-heading" className="landing-section__title">
              Everything a restaurant needs, nothing it doesn’t
            </h2>
            <p className="landing-section__subtitle">
              Designed for busy service hours—clean typography for diners, instant switches for
              staff.
            </p>
          </div>

          <div className="landing-features-grid">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <article key={title} className="landing-feature-card">
                <span className="landing-feature-card__icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <h3 className="landing-feature-card__title">{title}</h3>
                <p className="landing-feature-card__desc">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="how-it-works"
          className="landing-section"
          aria-labelledby="landing-workflow-heading"
        >
          <div className="landing-section__head">
            <span className="landing-eyebrow">How It Works</span>
            <h2 id="landing-workflow-heading" className="landing-section__title">
              From inquiry to live table QR in three steps
            </h2>
          </div>

          <ol className="landing-steps-grid">
            {WORKFLOW_STEPS.map(({ step, title, description }) => (
              <li key={step} className="landing-step-card">
                <span className="landing-step-card__num">{step}</span>
                <h3 className="landing-step-card__title">{title}</h3>
                <p className="landing-step-card__desc">{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <NfcSection isSelected={includeNfcTag} onSelectNfc={handleSelectNfcForInquiry} />

        <PricingSection
          selectedPlanId={selectedPlanId}
          onSelectPlan={handleSelectPlanForInquiry}
          includeNfcTag={includeNfcTag}
          onSelectNfc={handleSelectNfcForInquiry}
        />

        <ContactSection
          selectedPlanId={selectedPlanId}
          onSelectPlan={setSelectedPlanId}
          includeNfcTag={includeNfcTag}
          onToggleNfcTag={() => setIncludeNfcTag((prev) => !prev)}
        />
      </main>

      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <div className="landing-footer__brand">
            <span className="landing-nav__wordmark">Smart Menu</span>
            <p className="landing-footer__tagline">
              Real-time QR menus and daily availability control for restaurants.
            </p>
          </div>

          <div className="landing-footer__links">
            <a href="#features" className="landing-footer__link">
              Features
            </a>
            <a href="#nfc" className="landing-footer__link">
              NFC Tags
            </a>
            <a href="#pricing" className="landing-footer__link">
              Pricing
            </a>
            <a href="#contact" className="landing-footer__link">
              Contact
            </a>
            <Link to="/subscription" className="landing-footer__link">
              Plans Page
            </Link>
            <Link to="/staff/login" className="landing-footer__link">
              Staff Login
            </Link>
            <Link to="/menu/demo-restaurant" className="landing-footer__link">
              Sample QR
            </Link>
          </div>

          <div className="landing-footer__meta">
            <span className="landing-footer__credit">Built by Dhruba</span>
            <span
              className="landing-footer__version"
              title={`Smart Menu ${formatAppVersion({ includeCommit: true })}`}
            >
              {formatAppVersion()}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
