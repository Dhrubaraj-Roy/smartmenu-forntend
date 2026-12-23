/**
 * Shared static fallback markup (specks + bottom SVG horizon) rendered when canvas
 * animation is disabled (reduced motion, jsdom, or unavailable 2D context).
 */
const SeasonalFallback = ({
  specks,
  speckClassName,
  horizonClassName,
  horizonViewBox,
  pathClassName,
  pathD,
}) => (
  <>
    {specks.map((speck) => (
      <span
        key={speck.id}
        className={`sm-seasonal-backdrop__speck ${speckClassName}`}
        style={speck.style}
      />
    ))}

    <div className={`sm-seasonal-backdrop__horizon ${horizonClassName}`}>
      <svg
        className="sm-seasonal-backdrop__horizon-svg"
        viewBox={horizonViewBox}
        preserveAspectRatio="none"
      >
        <path className={pathClassName} d={pathD} />
      </svg>
    </div>
  </>
);

export default SeasonalFallback;
