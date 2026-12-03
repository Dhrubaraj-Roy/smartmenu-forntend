import { Navigate, Outlet, useLocation } from "react-router-dom";

import useAuth from "@/hooks/useAuth";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <BrandedCardLayout compact>
        <section aria-busy="true">
          <h1 className="sm-card-title">Checking session</h1>
          <p className="sm-card-subtitle">Verifying your staff credentials…</p>
        </section>
      </BrandedCardLayout>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/staff/login" replace state={{ from: location }} />;
  }

  return children || <Outlet />;
};

export default PrivateRoute;
