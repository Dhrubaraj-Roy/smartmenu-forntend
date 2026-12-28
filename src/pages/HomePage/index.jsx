import {
  BellRing,
  Palette,
  QrCode,
  Receipt,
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
import { LEGAL_NAV_LINKS } from "@/constants/legalPages";
import { formatAppVersion } from "@/helpers/version";
import AboutSection from "./components/AboutSection";
import ContactSection from "./components/ContactSection";
import HeroShowcase from "./components/HeroShowcase";
import NfcSection from "./components/NfcSection";
import PricingSection from "./components/PricingSection";
import "./styles.css";

const FEATURES = [
  {
    icon: QrCode,
    title: "Live Table QR Menus & Ordering",
    description:
      "Diners scan a general menu QR to browse Available Today and All Dishes—or scan a table-specific QR to order available dishes right from their seat with live status updates.",
  },
  {
    icon: BellRing,
    title: "Kitchen Alerts & Anti-Spam Queue",
    description:
      "New table orders ring in your Staff Portal Kitchen tab with sound alerts. Accept to start cooking or Reject unverified orders—with automatic 6-hour cooldowns on repeated declines.",
  },
  {
    icon: Receipt,
    title: "Simple-Sum Per-Table Billing",
    description:
      "Multiple rounds from the same table automatically combine into one clear unpaid bill (simple sum of dish prices, zero GST math) until staff mark it paid after checkout.",
  },
  {
    icon: Zap,
    title: "1-Tap Availability & Ordering Switch",
    description:
      "Kitchen or floor staff flip sold-out dishes on or off in seconds, or pause table QR ordering anytime with one switch to keep the menu view-only.",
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
    title: "Set up menu & table QR cards",
    description:
      "Start on the Free plan or Pro trial, organize categories in your Staff Portal, and print per-table Ordering QR cards (or read-only menu QRs) alongside ₹50 NFC tags.",
  },
  {
    step: "02",
    title: "Guests scan & order from table",
    description:
      "Guests only see dishes Available Today, add items to their table order, and track live kitchen status right on the menu page without installing any app.",
  },
  {
    step: "03",
    title: "Kitchen cooks & settles one bill",
    description:
      "Kitchen staff get an instant alert, accept or decline orders in one tap, and mark each table's combined simple-sum bill paid when guests finish dining.",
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
            <a href="#about" className="landing-nav__link">
              About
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
              <span>Live Menus · Table QR Ordering · Kitchen Bills</span>
            </span>

            <h1 id="landing-hero-heading" className="landing-hero__title">
              Menus that update as fast as your kitchen.
            </h1>

            <div className="landing-hero__goal">
              <Zap size={15} className="landing-hero__goal-icon" aria-hidden="true" />
              <span>
                Core Promise: Show guests <strong>only what&apos;s cooking right now</strong> — plus
                direct <strong>Table QR ordering &amp; live kitchen alerts</strong> when you turn it
                on.
              </span>
            </div>

            <p className="landing-hero__subtitle">
              Customers scan a table QR code or tap an NFC tag to browse{" "}
              <strong className="landing-hero__highlight">dishes available right now</strong> and
              optionally order straight from their table—no app installs, no zooming PDFs. Kitchen
              staff receive live sound-alerted orders, manage one simple bill per table, or switch
              table ordering on and off in a single tap.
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
              <Link to="/menu/demo-restaurant/table/1" className="sm-btn sm-btn--outline">
                <BellRing size={16} aria-hidden="true" />
                <span>Try Table 1 Ordering</span>
              </Link>
            </div>

            <ul className="landing-hero__meta" aria-label="Platform highlights">
              <li>Zero app install for guests</li>
              <li>Table QR ordering + kitchen alerts</li>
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

        <AboutSection />

        <ContactSection
          selectedPlanId={selectedPlanId}
          onSelectPlan={setSelectedPlanId}
          includeNfcTag={includeNfcTag}
          onToggleNfcTag={() => setIncludeNfcTag((prev) => !prev)}
        />
      </main>

      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <div className="landing-footer__top">
            <div className="landing-footer__brand">
              <span className="landing-nav__wordmark">Smart Menu</span>
              <p className="landing-footer__tagline">
                Real-time QR menus, table ordering, and daily dish availability for restaurants.
              </p>
            </div>

            <div className="landing-footer__columns">
              <div className="landing-footer__group">
                <span className="landing-footer__group-title">Product</span>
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
              </div>

              <div className="landing-footer__group">
                <span className="landing-footer__group-title">Company &amp; Legal</span>
                <div className="landing-footer__links">
                  <a href="#contact" className="landing-footer__link">
                    Contact
                  </a>
                  {LEGAL_NAV_LINKS.map((item) => (
                    <Link key={item.key} to={item.to} className="landing-footer__link">
                      {item.shortLabel || item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="landing-footer__bottom">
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
