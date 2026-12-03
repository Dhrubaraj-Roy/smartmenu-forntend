import { ClipboardCheck, LogOut, UserCircle2, UtensilsCrossed } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import Button from "@/components/Button";
import ThemeToggle from "@/components/ThemeToggle";
import useAuth from "@/hooks/useAuth";
import "./styles.css";

const NAV_ITEMS = [
  { to: "/staff", label: "Availability", icon: ClipboardCheck, end: true },
  { to: "/staff/menu", label: "Menu & QR", icon: UtensilsCrossed, end: false },
  { to: "/staff/profile", label: "Profile", icon: UserCircle2, end: false },
];

const StaffLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const displayName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username || "Staff";

  const handleLogout = () => {
    logout();
    navigate("/staff/login", { replace: true });
  };

  return (
    <div className="staff-shell">
      <a href="#staff-main-content" className="sm-skip-link no-print">
        Skip to main content
      </a>
      <header className="staff-topbar no-print">
        <div className="staff-topbar__inner">
          <div className="staff-brand">
            <span className="staff-brand__title">Smart Menu</span>
            <span className="sm-badge sm-badge--success">Staff Portal</span>
          </div>

          <nav className="staff-nav" aria-label="Staff navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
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
    </div>
  );
};

export default StaffLayout;
