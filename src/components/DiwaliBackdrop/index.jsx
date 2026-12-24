import BackdropCanvas from "@/components/SeasonalBackdrop/BackdropCanvas";
import { createScatterSpecks } from "@/components/SeasonalBackdrop/canvasUtils";
import SeasonalFallback from "@/components/SeasonalBackdrop/SeasonalFallback";
import { createDiwaliScene } from "./scene";
import "./styles.css";

const FALLBACK_EMBERS = createScatterSpecks(24, (index) => ({
  "--ember-left": `${((index * 29 + 7) % 94) + 3}%`,
  "--ember-top": `${((index * 23 + 9) % 82) + 6}%`,
  "--ember-size": `${[2.5, 3, 3.5, 2.2, 4][index % 5]}px`,
  "--ember-opacity": (0.45 + (index % 4) * 0.14).toFixed(2),
  "--ember-tone": ["#fbbf24", "#f59e0b", "#fb923c", "#f43f5e"][index % 4],
}));

const DIWALI_HORIZON_PATH = "M0 16 L0 10 Q150 4 300 10 T600 10 T900 10 T1200 10 L1200 16 Z";

function renderDiwaliFallback() {
  return (
    <SeasonalFallback
      specks={FALLBACK_EMBERS}
      speckClassName="sm-diwali__ember"
      horizonClassName="sm-diwali__horizon"
      horizonViewBox="0 0 1200 16"
      pathClassName="sm-diwali__glow-band"
      pathD={DIWALI_HORIZON_PATH}
    />
  );
}

/**
 * Ambient Diwali celebration backdrop with rising golden lantern embers and glowing bottom diyas.
 */
const DiwaliBackdrop = ({ variant = "adaptive" }) => (
  <BackdropCanvas
    className={`sm-diwali sm-diwali--${variant}`}
    variant={variant}
    createScene={createDiwaliScene}
    renderFallback={renderDiwaliFallback}
  />
);

export default DiwaliBackdrop;
