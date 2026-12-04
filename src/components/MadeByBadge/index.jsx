import { Link } from "react-router-dom";

import "./styles.css";

const MadeByBadge = ({ visible = true, redirectTo = "/", linkState }) => {
  if (!visible) {
    return null;
  }

  return (
    <Link
      to={redirectTo}
      state={linkState}
      className="made-by-badge no-print"
      aria-label="Made by Dhruba"
    >
      <span className="made-by-badge__text">
        Made by <strong className="made-by-badge__author">Dhruba</strong>
      </span>
    </Link>
  );
};

export default MadeByBadge;
