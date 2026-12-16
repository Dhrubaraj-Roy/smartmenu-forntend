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
  const { pathname } = useLocation();

  return (
    <>
      <Outlet />
      <BackendWakeupLoader hidden={!canShowWakeupOnPath(pathname)} />
    </>
  );
};

export default RootLayout;
