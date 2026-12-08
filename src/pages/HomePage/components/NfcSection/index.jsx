import { Check, MessageCircle, SmartphoneNfc } from "lucide-react";

import "@/components/Button/styles.css";
import LiveMenuNfcCard from "@/components/LiveMenuNfcCard";
import { buildNfcTagInquiryUrl, NFC_TAG_PRICE } from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import "./styles.css";

const NFC_PROCESS_STEPS = [
  {
    step: "01",
    title: "Order pre-programmed NFC tags",
    description:
      "Request tags at ₹50/tag—we program each tag with your restaurant's live menu link before delivery.",
  },
  {
    step: "02",
    title: "Place on tables or tent cards",
    description:
      "Stick the slim, weatherproof NFC disc beside your printable QR card or on the table corner—no batteries or Wi-Fi needed.",
  },
  {
    step: "03",
    title: "Diners tap their phone",
    description:
      "Guests hold any NFC-enabled iPhone or Android near the tag to open your menu in their browser—no camera focus or app install.",
  },
  {
    step: "04",
    title: "Kitchen changes sync on every tap",
    description:
      "Because tags open your live menu link, marking a dish sold out in your Staff Portal updates what guests see available right now.",
  },
];

const NFC_BENEFITS = [
  "Works on iPhone & Android with zero app downloads",
  `One-time ${formatCompactPrice(NFC_TAG_PRICE)}/tag — no recurring hardware fee`,
  "Pairs with Printable Table QR Cards as universal backup",
];

const NfcSection = ({ isSelected = false, onSelectNfc = null }) => {
  const whatsappUrl = buildNfcTagInquiryUrl();

  return (
    <section id="nfc" className="landing-section" aria-labelledby="landing-nfc-heading">
      <div className="landing-section__head">
        <span className="landing-eyebrow">
          NFC Table Tags · {formatCompactPrice(NFC_TAG_PRICE)} / tag
        </span>
        <h2 id="landing-nfc-heading" className="landing-section__title">
          How Tap-to-Open NFC Menu Tags Work
        </h2>
        <p className="landing-section__subtitle">
          Give diners an effortless tap experience even in dim lighting—every pre-programmed NFC tag
          opens your live Smart Menu showing dishes available right now.
        </p>
      </div>

      <div className="landing-nfc-layout">
        <ol className="landing-nfc-process" aria-label="NFC setup and dining process">
          {NFC_PROCESS_STEPS.map(({ step, title, description }) => (
            <li key={step} className="landing-nfc-step">
              <span className="landing-nfc-step__num">{step}</span>
              <div className="landing-nfc-step__content">
                <h3 className="landing-nfc-step__title">{title}</h3>
                <p className="landing-nfc-step__desc">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <aside className="landing-nfc-card-panel" aria-label="Live NFC tag preview and order">
          <LiveMenuNfcCard
            restaurantName="Spice Garden Kitchen"
            displayPath="/menu/spice-garden"
            tableLabel="Table 04"
            compact
          />

          <ul className="landing-nfc-benefits">
            {NFC_BENEFITS.map((benefit) => (
              <li key={benefit}>
                <Check size={14} className="landing-nfc-benefits__icon" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className="landing-nfc-panel-actions">
            {onSelectNfc && (
              <button type="button" className="sm-btn sm-btn--primary" onClick={onSelectNfc}>
                <SmartphoneNfc size={15} aria-hidden="true" />
                <span>
                  {isSelected
                    ? "NFC Tag Added to Inquiry ↓"
                    : `Order NFC Tags (${formatCompactPrice(NFC_TAG_PRICE)}/tag)`}
                </span>
              </button>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sm-btn sm-btn--outline"
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>WhatsApp for NFC Tags</span>
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default NfcSection;
