/**
 * Renders four decorative corner viewfinder brackets inside a `position: relative` container.
 * Size, inset, stroke width, and radius can be tuned via `--corner-*` CSS custom properties.
 */
const CornerBrackets = () => (
  <>
    <span className="sm-corner-bracket sm-corner-bracket--tl" aria-hidden="true" />
    <span className="sm-corner-bracket sm-corner-bracket--tr" aria-hidden="true" />
    <span className="sm-corner-bracket sm-corner-bracket--bl" aria-hidden="true" />
    <span className="sm-corner-bracket sm-corner-bracket--br" aria-hidden="true" />
  </>
);

export default CornerBrackets;
