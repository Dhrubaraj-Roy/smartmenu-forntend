import { ArrowUpRight, MessageCircle, SmartphoneNfc } from "lucide-react";
import { Link } from "react-router-dom";

import NfcTagVisual from "@/components/NfcTagVisual";
import { buildNfcTagInquiryUrl, NFC_TAG_ADDON } from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import "./styles.css";

/**
 * Shared promotional banner for the QR + NFC Table Tag Combo add-on (₹50/tag).
 * Used on both the HomePage pricing section and the Subscription plans page.
 */
const NfcComboBanner = ({
  onRequestNfc = null,
  isSelected = false,
  contactHref = "/subscription/contact?nfc=1",
  linkState = undefined,
}) => {
  const whatsappUrl = buildNfcTagInquiryUrl();

  return (
    <aside
      className={`nfc-combo-banner ${isSelected ? "nfc-combo-banner--selected" : ""}`.trim()}
      aria-label="QR + NFC Table Tag Combo add-on"
    >
      <div className="nfc-combo-banner__lead">
        <NfcTagVisual size="md" label="NFC" sublabel="₹50 TAG" />
        <div className="nfc-combo-banner__copy">
          <span className="sm-badge sm-badge--success nfc-combo-banner__badge">
            <SmartphoneNfc size={13} aria-hidden="true" />
            <span>{NFC_TAG_ADDON.badge}</span>
          </span>

          <h3 className="nfc-combo-banner__title">{NFC_TAG_ADDON.title}</h3>
          <p className="nfc-combo-banner__desc">
            {NFC_TAG_ADDON.description}{" "}
            <strong>Contact us directly to order NFC tags for your tables.</strong>
          </p>
        </div>
      </div>

      <div className="nfc-combo-banner__offer">
        <div className="nfc-combo-banner__price-block">
          <span className="nfc-combo-banner__price">{formatCompactPrice(NFC_TAG_ADDON.price)}</span>
          <span className="nfc-combo-banner__unit">{NFC_TAG_ADDON.unit}</span>
        </div>

        <div className="nfc-combo-banner__actions">
          {onRequestNfc ? (
            <button type="button" className="sm-btn sm-btn--primary" onClick={onRequestNfc}>
              <span>{isSelected ? "NFC Tag Added to Inquiry ↓" : "Add NFC Tag (₹50)"}</span>
            </button>
          ) : (
            <Link to={contactHref} state={linkState} className="sm-btn sm-btn--primary">
              <span>Order NFC Tags</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sm-btn sm-btn--outline"
          >
            <MessageCircle size={15} aria-hidden="true" />
            <span>WhatsApp for NFC</span>
          </a>
        </div>
      </div>
    </aside>
  );
};

export default NfcComboBanner;
