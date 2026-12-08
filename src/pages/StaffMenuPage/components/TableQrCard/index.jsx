import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Printer,
  SmartphoneNfc,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import Button from "@/components/Button";
import Input from "@/components/Input";
import LiveMenuQrCard from "@/components/LiveMenuQrCard";
import NfcTagVisual from "@/components/NfcTagVisual";
import { buildNfcTagInquiryUrl } from "@/constants/subscriptionPlans";
import { buildQrCardSvg } from "@/helpers/qrCardExport";
import "./styles.css";

const TableQrCard = ({ restaurant }) => {
  const location = useLocation();
  const qrWrapperRef = useRef(null);
  const [tableLabel, setTableLabel] = useState("");
  const [copied, setCopied] = useState(false);

  if (!restaurant) {
    return null;
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const publicPath = `/menu/${restaurant.slug}`;
  const publicUrl = `${origin}${publicPath}`;
  const qrUrl = `${publicUrl}?src=qr`;

  const handleCopyLink = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadSvg = () => {
    const svgEl = qrWrapperRef.current?.querySelector("svg");
    if (!svgEl) {
      return;
    }

    const svgMarkup = buildQrCardSvg({
      qrSvgElement: svgEl,
      restaurantName: restaurant.name,
      tableLabel,
      displayUrl: publicUrl,
    });
    if (!svgMarkup) {
      return;
    }

    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${restaurant.slug}-menu-qr.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="sm-card table-qr-panel" aria-labelledby="table-qr-heading">
      <div className="table-qr-panel__head no-print">
        <div>
          <h2 id="table-qr-heading" className="table-qr-panel__title">
            Printable Table QR Code
          </h2>
          <p className="sm-card-subtitle">
            Customers who scan this QR code go directly to your live daily menu.
          </p>
        </div>
      </div>

      <div className="table-qr-panel__label-input no-print">
        <Input
          id="qr-table-label"
          label="Table label for tent card (optional)"
          placeholder="e.g. Table 4 or Counter"
          value={tableLabel}
          onChange={(event) => setTableLabel(event.target.value)}
        />
      </div>

      <LiveMenuQrCard
        restaurantName={restaurant.name}
        qrValue={qrUrl}
        displayUrl={publicUrl}
        tableLabel={tableLabel}
        qrWrapperRef={qrWrapperRef}
        qrSize={184}
      />

      <div className="table-qr-panel__actions no-print">
        <Button onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" />
          <span>Print QR Card</span>
        </Button>
        <Button variant="secondary" onClick={handleDownloadSvg}>
          <Download size={16} aria-hidden="true" />
          <span>Download QR Card</span>
        </Button>
        <Button variant="secondary" onClick={handleCopyLink}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span>{copied ? "Copied!" : "Copy link"}</span>
        </Button>
        <Link to={publicPath} className="table-qr-panel__link" target="_blank" rel="noreferrer">
          <span>Open menu</span>
          <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="qr-nfc-promo no-print">
        <div className="qr-nfc-promo__lead">
          <NfcTagVisual size="mini" />
          <div className="qr-nfc-promo__copy">
            <div className="qr-nfc-promo__head">
              <span className="sm-badge sm-badge--success qr-nfc-promo__badge">
                <SmartphoneNfc size={13} aria-hidden="true" />
                <span>QR + NFC Combo · ₹50 / tag</span>
              </span>
            </div>
            <p className="qr-nfc-promo__text">
              Upgrade your tables with pre-programmed tap-to-open <strong>NFC tags</strong> at just{" "}
              <strong>₹50/tag</strong>—customers tap their phone or scan the QR code with zero apps.
              Contact us to order NFC tags for <strong>{restaurant.name}</strong>.
            </p>
          </div>
        </div>
        <div className="qr-nfc-promo__actions">
          <a
            href={buildNfcTagInquiryUrl({ restaurantName: restaurant.name, slug: restaurant.slug })}
            target="_blank"
            rel="noopener noreferrer"
            className="sm-btn sm-btn--primary"
          >
            <MessageCircle size={14} aria-hidden="true" />
            <span>Contact to Order NFC Tag</span>
          </a>
          <Link
            to="/subscription/contact?nfc=1"
            state={{ from: `${location.pathname}${location.search}` }}
            className="sm-btn sm-btn--outline"
          >
            <span>More contact options</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TableQrCard;
