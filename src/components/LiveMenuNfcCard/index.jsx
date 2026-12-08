import { SmartphoneNfc } from "lucide-react";

import LiveTableCardShell from "@/components/LiveTableCardShell";
import NfcTagVisual from "@/components/NfcTagVisual";
import "./styles.css";

/**
 * Branded tap-to-open Live Menu NFC table card preview matching LiveMenuQrCard.
 */
const LiveMenuNfcCard = ({
  restaurantName,
  displayPath = "/menu/spice-garden",
  tableLabel = "",
  eyebrow = "Tap your phone for",
  headline = "LIVE MENU",
  compact = false,
}) => {
  const formattedTableLabel = tableLabel.trim() ? `${tableLabel.trim()} · Tap-to-Open NFC` : "";

  return (
    <LiveTableCardShell
      className="live-nfc-card"
      compact={compact}
      ariaLabel={`NFC tag card for ${restaurantName}`}
      eyebrow={eyebrow}
      headline={headline}
      restaurantName={restaurantName}
      tableLabel={formattedTableLabel}
      ctaIcon={<SmartphoneNfc size={15} aria-hidden="true" />}
      ctaText="Hold phone near tag to view live dishes"
      ctaTone="emerald"
      displayUrl={displayPath}
    >
      <div className="live-nfc-card__disc-wrap">
        <NfcTagVisual size="md" label="NFC" sublabel="TAP PHONE" />
      </div>
    </LiveTableCardShell>
  );
};

export default LiveMenuNfcCard;
