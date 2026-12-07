import { Check, Copy, Download, ExternalLink, Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import Button from "@/components/Button";
import Input from "@/components/Input";
import "./styles.css";

const TableQrCard = ({ restaurant }) => {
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

    const serializer = new XMLSerializer();
    const svgMarkup = serializer.serializeToString(svgEl);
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

      <div className="qr-tent-card" aria-label={`QR card for ${restaurant.name}`}>
        <div className="qr-tent-card__brand">{restaurant.name}</div>
        {tableLabel.trim() && <div className="qr-tent-card__table">{tableLabel.trim()}</div>}

        <div className="qr-tent-card__code" ref={qrWrapperRef}>
          <QRCodeSVG
            value={qrUrl}
            size={184}
            level="M"
            marginSize={2}
            title={`QR code for ${restaurant.name} menu`}
          />
        </div>

        <p className="qr-tent-card__cta">Scan to view today&apos;s live menu</p>
        <p className="qr-tent-card__url">{publicUrl}</p>
      </div>

      <div className="table-qr-panel__actions no-print">
        <Button onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" />
          <span>Print QR Card</span>
        </Button>
        <Button variant="secondary" onClick={handleDownloadSvg}>
          <Download size={16} aria-hidden="true" />
          <span>Download SVG</span>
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
    </section>
  );
};

export default TableQrCard;
