import { DIETARY_LABELS, DIETARY_TYPES } from "@/constants/dietaryTypes";
import "./styles.css";

const TONE_BY_TYPE = {
  [DIETARY_TYPES.VEG]: "veg",
  [DIETARY_TYPES.NON_VEG]: "non-veg",
  [DIETARY_TYPES.VEGAN]: "vegan",
  [DIETARY_TYPES.EGG]: "egg",
};

const DietaryBadge = ({ type }) => {
  const label = DIETARY_LABELS[type] || type;
  const tone = TONE_BY_TYPE[type] || "veg";

  return (
    <span className={`dietary-badge dietary-badge--${tone}`}>
      <span className="dietary-badge__mark" aria-hidden="true">
        <span className="dietary-badge__dot" />
      </span>
      <span>{label}</span>
    </span>
  );
};

export default DietaryBadge;
