import { Link } from "react-router-dom";

import "@/components/Button/styles.css";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const NotFoundPage = () => {
  return (
    <BrandedCardLayout compact>
      <span className="sm-badge">404</span>
      <h1 className="sm-card-title not-found-page__title">Page not found</h1>
      <p className="sm-card-subtitle">
        The page you are looking for does not exist or may have moved.
      </p>
      <div className="not-found-page__actions">
        <Link to="/" className="sm-btn sm-btn--primary">
          Go home
        </Link>
      </div>
    </BrandedCardLayout>
  );
};

export default NotFoundPage;
