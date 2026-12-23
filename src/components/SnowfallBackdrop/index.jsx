import BackdropCanvas from "@/components/SeasonalBackdrop/BackdropCanvas";
import { createScatterSpecks } from "@/components/SeasonalBackdrop/canvasUtils";
import SeasonalFallback from "@/components/SeasonalBackdrop/SeasonalFallback";
import { createSnowfallScene } from "./scene";
import "./styles.css";

const FALLBACK_FLAKES = createScatterSpecks(24, (index) => ({
  "--flake-left": `${((index * 31 + 5) % 96) + 2}%`,
  "--flake-top": `${((index * 19 + 7) % 86) + 4}%`,
  "--flake-size": `${[2, 2.5, 3, 2.2, 3.5][index % 5]}px`,
  "--flake-opacity": (0.35 + (index % 4) * 0.15).toFixed(2),
}));

const SNOWFALL_BANK_PATH =
  "M0 10 L18 8 L32 9 L48 7 L64 8 L82 6 L104 9 L122 7 L142 8 L164 6 L186 9 L208 7 L228 8 L252 6 L276 9 L298 7 L320 8 L344 5 L368 9 L392 7 L414 8 L438 6 L462 8 L484 7 L510 9 L536 6 L558 8 L582 7 L606 9 L630 6 L654 8 L678 7 L702 9 L726 6 L750 8 L774 7 L798 9 L822 6 L848 8 L872 7 L896 9 L920 6 L944 8 L968 7 L992 9 L1018 6 L1042 8 L1066 7 L1090 9 L1116 6 L1140 8 L1164 7 L1184 9 L1200 8 L1200 12 L0 12 Z";

function renderSnowfallFallback() {
  return (
    <SeasonalFallback
      specks={FALLBACK_FLAKES}
      speckClassName="sm-snowfall__flake"
      horizonClassName="sm-snowfall__bank"
      horizonViewBox="0 0 1200 12"
      pathClassName="sm-snowfall__mound"
      pathD={SNOWFALL_BANK_PATH}
    />
  );
}

/**
 * Realistic seasonal snowfall layer where flakes physically collect along the bottom edge.
 */
const SnowfallBackdrop = ({ variant = "adaptive" }) => (
  <BackdropCanvas
    className={`sm-snowfall sm-snowfall--${variant}`}
    variant={variant}
    createScene={createSnowfallScene}
    renderFallback={renderSnowfallFallback}
  />
);

export default SnowfallBackdrop;
