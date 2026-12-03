import { QrCode, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import "@/components/Button/styles.css";
import { apiURL } from "@/helpers/env";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import "./styles.css";

const HomePage = () => {
  return (
    <BrandedCardLayout>
      <span className="sm-badge sm-badge--success">Smart Menu</span>
      <h1 className="sm-card-title home-page__title">Live Restaurant Daily Menu</h1>
      <p className="sm-card-subtitle">
        Customers scan a table QR code to open <code>/menu/&lt;slug&gt;</code> and see dishes
        available right now, while restaurant staff sign in to update daily availability.
      </p>

      <div className="home-page__actions">
        <Link to="/staff/login" className="sm-btn sm-btn--primary">
          <ShieldCheck size={16} aria-hidden="true" />
          <span>Staff Portal Sign In</span>
        </Link>
        <Link to="/menu/demo-restaurant" className="sm-btn sm-btn--outline">
          <QrCode size={16} aria-hidden="true" />
          <span>Preview Sample QR Route</span>
        </Link>
      </div>

      <div className="home-page__env">
        <span className="home-page__env-label">API Base URL:</span>{" "}
        <code>{apiURL || "Same-origin Vite /api proxy"}</code>
      </div>
    </BrandedCardLayout>
  );
};

export default HomePage;
