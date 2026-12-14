import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  MessageCircle,
  Printer,
  QrCode,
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

function getNextTableNumber(current) {
  if (!current) {
    return "1";
  }
  const match = current.match(/^(.*?)(\d+)$/);
  if (!match) {
    return "";
  }
  const [, prefix, digits] = match;
  return `${prefix}${Number(digits) + 1}`;
}

const TableQrCard = ({ restaurant }) => {
  const location = useLocation();
  const qrWrapperRef = useRef(null);
  const [qrMode, setQrMode] = useState("table");
  const [tableNumber, setTableNumber] = useState("");
  const [tableLabel, setTableLabel] = useState("");
  const [copied, setCopied] = useState(false);

  if (!restaurant) {
    return null;
  }

  const isTableMode = qrMode === "table";
  const isTableOrderingEnabled = restaurant.table_ordering_enabled ?? true;
  const sanitizedTableNumber = tableNumber
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 20);
  const hasValidTableNumber = Boolean(sanitizedTableNumber);
  const isActionReady = !isTableMode || hasValidTableNumber;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const publicPath =
    isTableMode && hasValidTableNumber
      ? `/menu/${restaurant.slug}/table/${encodeURIComponent(sanitizedTableNumber)}`
      : `/menu/${restaurant.slug}`;
  const publicUrl = `${origin}${publicPath}`;
  const qrUrl = `${publicUrl}?src=qr`;
  const effectiveTableLabel = isTableMode
    ? tableLabel.trim() || (hasValidTableNumber ? `Table ${sanitizedTableNumber}` : "")
    : tableLabel.trim();

  const nextTableSuggestion = isTableMode ? getNextTableNumber(sanitizedTableNumber) : "";

  const handleCopyLink = async () => {
    if (!isActionReady) {
      return;
    }
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadSvg = () => {
    if (!isActionReady) {
      return;
    }
    const svgEl = qrWrapperRef.current?.querySelector("svg");
    if (!svgEl) {
      return;
    }

    const svgMarkup = buildQrCardSvg({
      qrSvgElement: svgEl,
      restaurantName: restaurant.name,
      tableLabel: effectiveTableLabel,
      displayUrl: publicUrl,
    });
    if (!svgMarkup) {
      return;
    }

    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download =
      isTableMode && hasValidTableNumber
        ? `${restaurant.slug}-table-${sanitizedTableNumber.toLowerCase()}-qr.svg`
        : `${restaurant.slug}-menu-qr.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleNextTable = () => {
    if (!nextTableSuggestion) {
      return;
    }
    setTableNumber(nextTableSuggestion);
    setTableLabel("");
  };

  return (
    <section className="sm-card table-qr-panel" aria-labelledby="table-qr-heading">
      <div className="table-qr-panel__head no-print">
        <div>
          <h2 id="table-qr-heading" className="table-qr-panel__title">
            Printable Table QR Code
          </h2>
          <p className="sm-card-subtitle">
            Choose whether this QR code lets guests order from a table or opens a read-only menu.
          </p>
        </div>
      </div>

      <div
        className="sm-segmented-tabs table-qr-modes no-print"
        role="tablist"
        aria-label="QR code mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isTableMode}
          className={`sm-segmented-tab ${isTableMode ? "sm-segmented-tab--active" : ""}`.trim()}
          onClick={() => setQrMode("table")}
        >
          <QrCode size={15} aria-hidden="true" />
          <span>Table Ordering QR</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isTableMode}
          className={`sm-segmented-tab ${!isTableMode ? "sm-segmented-tab--active" : ""}`.trim()}
          onClick={() => setQrMode("general")}
        >
          <Eye size={15} aria-hidden="true" />
          <span>Read-Only Menu QR</span>
        </button>
      </div>

      <div className="table-qr-panel__inputs no-print">
        {isTableMode && (
          <Input
            id="qr-table-number"
            label="Table number (required for ordering)"
            placeholder="e.g. 5 or A1"
            value={tableNumber}
            onChange={(event) => setTableNumber(event.target.value)}
          />
        )}
        <Input
          id="qr-table-label"
          label={
            isTableMode ? "Custom tent card label (optional)" : "Poster / counter label (optional)"
          }
          placeholder={isTableMode ? "e.g. Table 5 or Patio" : "e.g. Counter or Takeaway"}
          value={tableLabel}
          onChange={(event) => setTableLabel(event.target.value)}
        />
      </div>

      {isTableMode ? (
        !hasValidTableNumber ? (
          <div className="table-qr-notice table-qr-notice--warning no-print" role="status">
            <AlertCircle size={16} aria-hidden="true" />
            <span>
              Enter a <strong>table number</strong> above to generate a Table Ordering QR. Without a
              table number, guests can only view the menu (read-only).
            </span>
          </div>
        ) : !isTableOrderingEnabled ? (
          <div className="table-qr-notice table-qr-notice--warning no-print" role="status">
            <AlertCircle size={16} aria-hidden="true" />
            <span>
              Table ordering is currently turned <strong>Off</strong> in Kitchen &amp; Bills. Table{" "}
              {sanitizedTableNumber} QR will stay read-only until you turn Table Orders back On.
            </span>
          </div>
        ) : (
          <div className="table-qr-notice table-qr-notice--ready no-print" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>
              <strong>Table {sanitizedTableNumber} Ordering QR ready</strong> — guests who scan this
              code can place orders directly to your kitchen.
            </span>
          </div>
        )
      ) : (
        <div className="table-qr-notice table-qr-notice--readonly no-print" role="status">
          <Eye size={16} aria-hidden="true" />
          <span>
            <strong>Read-Only Menu QR</strong> — guests can browse dishes and prices, but cannot
            place orders (best for posters, flyers, or Instagram).
          </span>
        </div>
      )}

      <LiveMenuQrCard
        restaurantName={restaurant.name}
        qrValue={qrUrl}
        displayUrl={publicUrl}
        tableLabel={effectiveTableLabel}
        qrWrapperRef={qrWrapperRef}
        qrSize={184}
      />

      <div className="table-qr-panel__actions no-print">
        <Button onClick={() => window.print()} disabled={!isActionReady}>
          <Printer size={16} aria-hidden="true" />
          <span>Print QR Card</span>
        </Button>
        <Button variant="secondary" onClick={handleDownloadSvg} disabled={!isActionReady}>
          <Download size={16} aria-hidden="true" />
          <span>Download QR Card</span>
        </Button>
        <Button variant="secondary" onClick={handleCopyLink} disabled={!isActionReady}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span>{copied ? "Copied!" : "Copy link"}</span>
        </Button>
        {isTableMode && hasValidTableNumber && nextTableSuggestion && (
          <Button variant="secondary" onClick={handleNextTable}>
            <span>Next: Table {nextTableSuggestion}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Button>
        )}
        {isActionReady && (
          <Link to={publicPath} className="table-qr-panel__link" target="_blank" rel="noreferrer">
            <span>Open menu</span>
            <ExternalLink size={14} aria-hidden="true" />
          </Link>
        )}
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
