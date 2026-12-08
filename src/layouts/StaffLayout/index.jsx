import {
  ClipboardCheck,
  ExternalLink,
  LogOut,
  Store,
  UserCircle2,
  UtensilsCrossed,
} from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import Button from "@/components/Button";
import MadeByBadge from "@/components/MadeByBadge";
import RestaurantMonogram from "@/components/RestaurantMonogram";
import SnowfallBackdrop from "@/components/SnowfallBackdrop";
import ThemeToggle from "@/components/ThemeToggle";
import { shouldShowAttribution } from "@/helpers/restaurant";
import { formatAppVersion } from "@/helpers/version";
import useActiveStaffRestaurant from "@/hooks/useActiveStaffRestaurant";
import useAuth from "@/hooks/useAuth";
import "./styles.css";

const NAV_ITEMS = [
  { to: "/staff", label: "Availability", icon: ClipboardCheck, end: true },
  { to: "/staff/menu", label: "Menu & QR", icon: UtensilsCrossed, end: false },
  { to: "/staff/restaurant", label: "Restaurant", icon: Store, end: false },
  { to: "/staff/profile", label: "Profile", icon: UserCircle2, end: false },
];

const StaffLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { activeRestaurant, searchParams } = useActiveStaffRestaurant();

  const restaurantQuery = searchParams.get("restaurant");
  const navSuffix = restaurantQuery ? `?restaurant=${encodeURIComponent(restaurantQuery)}` : "";

  const displayName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username || "Staff";

  const showAttribution = shouldShowAttribution(activeRestaurant);

  const handleLogout = () => {
    logout();
    navigate("/staff/login", { replace: true });
  };

  return (
    <div className="staff-shell">
      <SnowfallBackdrop variant="night" />
      <a href="#staff-main-content" className="sm-skip-link no-print">
        Skip to main content
      </a>
      <header className="staff-topbar no-print">
        <div className="staff-topbar__inner">
          <div className="staff-brand">
            <span className="staff-brand__title">Smart Menu</span>
            <span className="sm-badge sm-badge--success">Staff Portal</span>
            <span
              className="staff-brand__version"
              title={`Smart Menu ${formatAppVersion({ includeCommit: true })}`}
            >
              {formatAppVersion()}
            </span>
            {activeRestaurant && (
              <div
                className="staff-brand__restaurant"
                aria-label={`Managing ${activeRestaurant.name}`}
              >
                <RestaurantMonogram
                  name={activeRestaurant.name}
                  slug={activeRestaurant.slug}
                  logoSrc={activeRestaurant.logo_url || activeRestaurant.logo || null}
                  size="sm"
                />
                <span className="staff-brand__restaurant-name">{activeRestaurant.name}</span>
                <span
                  className={`staff-brand__status-dot ${
                    (activeRestaurant.is_open ?? true)
                      ? "staff-brand__status-dot--open"
                      : "staff-brand__status-dot--closed"
                  }`}
                  title={
                    (activeRestaurant.is_open ?? true) ? "Open to customers" : "Closed to customers"
                  }
                  aria-hidden="true"
                />
              </div>
            )}
          </div>

          <nav className="staff-nav" aria-label="Staff navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={`${to}${navSuffix}`}
                end={end}
                className={({ isActive }) =>
                  isActive ? "staff-nav__link staff-nav__link--active" : "staff-nav__link"
                }
              >
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="staff-account">
            {activeRestaurant?.slug && (
              <Link
                to={`/menu/${encodeURIComponent(activeRestaurant.slug)}`}
                className="staff-topbar__live-link"
                target="_blank"
                rel="noreferrer"
                title={`Open live customer menu for ${activeRestaurant.name}`}
              >
                <span>Live Menu</span>
                <ExternalLink size={14} aria-hidden="true" />
              </Link>
            )}
            <span className="staff-account__name">{displayName}</span>
            <ThemeToggle compact />
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut size={16} aria-hidden="true" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main id="staff-main-content" className="staff-main">
        {children || <Outlet />}
      </main>

      <MadeByBadge
        visible={showAttribution}
        redirectTo="/subscription"
        linkState={{ from: `${location.pathname}${location.search}` }}
      />
    </div>
  );
};

export default StaffLayout;
