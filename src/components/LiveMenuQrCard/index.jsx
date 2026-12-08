import { Camera } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

import CornerBrackets from "@/components/CornerBrackets";
import LiveTableCardShell from "@/components/LiveTableCardShell";
import "./styles.css";

/**
 * Branded, print-ready Live Menu QR tent card featuring an emerald-to-amber
 * accent bar, live restaurant pill, corner-bracket scan frame, and camera prompt.
 */
const LiveMenuQrCard = ({
  restaurantName,
  qrValue,
  displayUrl = "",
  tableLabel = "",
  qrWrapperRef = null,
  qrSize = 184,
  compact = false,
}) => {
  return (
    <LiveTableCardShell
      className="live-qr-card"
      compact={compact}
      ariaLabel={`QR card for ${restaurantName}`}
      eyebrow="Scan the QR code for"
      headline="OUR LIVE MENU"
      restaurantName={restaurantName}
      tableLabel={tableLabel}
      ctaIcon={<Camera size={15} aria-hidden="true" />}
      ctaText="Point your camera to view"
      displayUrl={displayUrl}
    >
      <div className="live-qr-card__frame" ref={qrWrapperRef}>
        <CornerBrackets />
        <div className="live-qr-card__code-box">
          <QRCodeSVG
            value={qrValue}
            size={qrSize}
            level="M"
            marginSize={1}
            bgColor="#ffffff"
            fgColor="#111827"
            title={`QR code for ${restaurantName} menu`}
          />
        </div>
      </div>
    </LiveTableCardShell>
  );
};

export default LiveMenuQrCard;
