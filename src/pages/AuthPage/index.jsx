import { Navigate, useLocation } from "react-router-dom";

import LoginForm from "@/components/auth/LoginForm";
import useAuth from "@/hooks/useAuth";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";

const AuthPage = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  const destination =
    (location.state?.from?.pathname || "/staff") + (location.state?.from?.search || "");

  if (!isLoading && isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  return (
    <BrandedCardLayout maxWidth="26rem">
      <LoginForm />
    </BrandedCardLayout>
  );
};

export default AuthPage;
