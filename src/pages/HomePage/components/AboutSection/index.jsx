import { ArrowUpRight, Building2, ShieldCheck, Store } from "lucide-react";
import { Link } from "react-router-dom";

import { SUBSCRIPTION_CONTACT } from "@/constants/subscriptionPlans";
import "./styles.css";

const ABOUT_HIGHLIGHTS = [
  {
    icon: Store,
    title: "Built for Real Kitchens",
    description:
      "Smart Menu is a software-as-a-service (SaaS) platform that gives restaurants, cafes, and dining venues live digital QR menus and real-time dish availability control.",
  },
  {
    icon: Building2,
    title: "Operated in India",
    description: `Independently developed and supported by ${SUBSCRIPTION_CONTACT.operatorName} under ${SUBSCRIPTION_CONTACT.businessName}, serving hospitality teams with simple, transparent INR plans.`,
  },
  {
    icon: ShieldCheck,
    title: "Clear Pricing & Policies",
    description:
      "Start free or with a 30-day Pro trial, upgrade to Monthly or Yearly Pro anytime, and review our published Terms, Privacy, and 5–7 business day Refund Policy below.",
  },
];

const AboutSection = () => {
  return (
    <section id="about" className="landing-section" aria-labelledby="landing-about-heading">
      <div className="landing-about">
        <div className="landing-section__head">
          <span className="landing-eyebrow">About Us</span>
          <h2 id="landing-about-heading" className="landing-section__title">
            Digital restaurant menu &amp; ordering software, kept simple
          </h2>
          <p className="landing-section__subtitle">
            Smart Menu is an online software service that helps restaurants publish live table QR
            menus, toggle sold-out dishes in one tap, and accept table orders without requiring any
            app install from diners.
          </p>
        </div>

        <div className="landing-about__grid">
          {ABOUT_HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <article key={title} className="landing-about__card">
              <span className="landing-about__card-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <h3 className="landing-about__card-title">{title}</h3>
              <p className="landing-about__card-desc">{description}</p>
            </article>
          ))}
        </div>

        <div className="landing-about__links">
          <Link to="/about" className="sm-text-link landing-about__link">
            <span>Read full About Us</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <Link to="/refund-policy" className="sm-text-link landing-about__link">
            <span>Refund &amp; Cancellation Policy</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
