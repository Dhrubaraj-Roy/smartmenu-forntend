import CornerBrackets from "@/components/CornerBrackets";
import "./styles.css";

/**
 * Vector NFC contactless tag emblem with curved emerald corner brackets
 * matching the Smart Menu QR scan frame.
 */
const NfcTagVisual = ({ size = "mini", label = "NFC", sublabel = "TAP" }) => {
  return (
    <div className={`nfc-tag-visual nfc-tag-visual--${size}`} aria-label="Tap-to-open NFC tag">
      <CornerBrackets />

      <div className="nfc-tag-visual__disc" aria-hidden="true">
        <svg
          className="nfc-tag-visual__waves"
          viewBox="0 0 28 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7.5 16.5C9.5 14 9.5 10 7.5 7.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M12 19C15.2 15 15.2 9 12 5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M16.5 21.5C21 16 21 8 16.5 2.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
        <span className="nfc-tag-visual__label">{label}</span>
        {sublabel && size !== "mini" && (
          <span className="nfc-tag-visual__sublabel">{sublabel}</span>
        )}
      </div>
    </div>
  );
};

export default NfcTagVisual;
