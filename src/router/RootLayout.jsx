import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import BackendWakeupLoader from "@/components/BackendWakeupLoader";

function canShowWakeupOnPath(pathname) {
  const normalized = !pathname || pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (normalized.startsWith("/menu/")) {
    return true;
  }
  if (normalized === "/staff/register" || normalized === "/staff/register/contact") {
    return false;
  }
  return normalized === "/staff" || normalized.startsWith("/staff/");
}

const RootLayout = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash && typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
  }, [hash, pathname]);

  return (
    <>
      <Outlet />
      <BackendWakeupLoader hidden={!canShowWakeupOnPath(pathname)} />
    </>
  );
};

export default RootLayout;
