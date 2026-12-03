import { Link, useParams } from "react-router-dom";

import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const PublicMenuPage = () => {
  const { slug } = useParams();

  return (
    <BrandedCardLayout>
      <span className="sm-badge sm-badge--success">Customer QR Menu</span>
      <h1 className="sm-card-title public-menu-page__title">Menu for {slug}</h1>
      <p className="sm-card-subtitle">
        Public menu data from <code>/api/menu/{slug}/</code> (Available Today &amp; All Dishes) will
        render here in Milestone 3.
      </p>
      <div className="public-menu-page__footer">
        <Link to="/" className="sm-text-link">
          Back to home
        </Link>
      </div>
    </BrandedCardLayout>
  );
};

export default PublicMenuPage;
