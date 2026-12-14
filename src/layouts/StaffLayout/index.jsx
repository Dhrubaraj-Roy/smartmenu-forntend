import { useQuery } from "@tanstack/react-query";
import {
  BellRing,
  ClipboardCheck,
  ExternalLink,
  LogOut,
  Store,
  UserCircle2,
  UtensilsCrossed,
  Volume2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import Button from "@/components/Button";
import MadeByBadge from "@/components/MadeByBadge";
import RestaurantMonogram from "@/components/RestaurantMonogram";
import SnowfallBackdrop from "@/components/SnowfallBackdrop";
import ThemeToggle from "@/components/ThemeToggle";
import {
  getKitchenAudioStatus,
  isKitchenSoundEnabled,
  playKitchenBell,
  unlockKitchenAudio,
} from "@/helpers/kitchenSound";
import { shouldShowAttribution } from "@/helpers/restaurant";
import { formatOrderDishesSummary } from "@/helpers/tableOrders";
import { formatAppVersion } from "@/helpers/version";
import useActiveStaffRestaurant from "@/hooks/useActiveStaffRestaurant";
import useAuth from "@/hooks/useAuth";
import {
  buildLiveSyncQueryOptions,
  fetchStaffOrderSummary,
  KITCHEN_ORDERS_POLL_INTERVAL_MS,
  menuQueryKeys,
  StaffRealtimeProvider,
  useStaffRealtimeSync,
} from "@/services/menu";
import "./styles.css";

const NAV_ITEMS = [
  { to: "/staff", label: "Availability", icon: ClipboardCheck, end: true },
  { to: "/staff/kitchen", label: "Kitchen & Bills", icon: BellRing, end: false },
  { to: "/staff/menu", label: "Menu & QR", icon: UtensilsCrossed, end: false },
  { to: "/staff/restaurant", label: "Restaurant", icon: Store, end: false },
  { to: "/staff/profile", label: "Profile", icon: UserCircle2, end: false },
];

function formatOrderAlertSummary(order) {
  if (!order) {
    return "";
  }
  return `Table ${order.table_number} ordered: ${formatOrderDishesSummary(order, 3)}`;
}

const StaffLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { activeRestaurant, searchParams } = useActiveStaffRestaurant();

  const restaurantQuery = searchParams.get("restaurant");
  const navSuffix = restaurantQuery ? `?restaurant=${encodeURIComponent(restaurantQuery)}` : "";
  const activeRestaurantId = activeRestaurant?.id ?? null;

  const { status: realtimeStatus, isConnected: isRealtimeConnected } = useStaffRealtimeSync({
    restaurantId: activeRestaurantId,
    enabled: activeRestaurantId !== null,
  });

  const summaryQuery = useQuery({
    queryKey: menuQueryKeys.staffOrderSummary(activeRestaurantId),
    queryFn: ({ signal }) => fetchStaffOrderSummary(activeRestaurantId, { signal }),
    enabled: activeRestaurantId !== null,
    ...buildLiveSyncQueryOptions(KITCHEN_ORDERS_POLL_INTERVAL_MS, {
      background: false,
      streamConnected: isRealtimeConnected,
    }),
  });

  const [soundEnabled, setSoundEnabled] = useState(isKitchenSoundEnabled);
  const [audioStatus, setAudioStatus] = useState(getKitchenAudioStatus);

  useEffect(() => {
    const syncAudioPrefs = () => {
      setSoundEnabled(isKitchenSoundEnabled());
      setAudioStatus(getKitchenAudioStatus());
    };
    const handleUnlocked = () => setAudioStatus("unlocked");
    const handleUnlockGesture = () => {
      unlockKitchenAudio().then((unlocked) => {
        if (unlocked) {
          setAudioStatus("unlocked");
          window.removeEventListener("pointerdown", handleUnlockGesture);
          window.removeEventListener("keydown", handleUnlockGesture);
        }
      });
    };

    window.addEventListener("sm:kitchen-sound-change", syncAudioPrefs);
    window.addEventListener("sm:kitchen-audio-unlocked", handleUnlocked);
    window.addEventListener("pointerdown", handleUnlockGesture, { passive: true });
    window.addEventListener("keydown", handleUnlockGesture, { passive: true });
    return () => {
      window.removeEventListener("sm:kitchen-sound-change", syncAudioPrefs);
      window.removeEventListener("sm:kitchen-audio-unlocked", handleUnlocked);
      window.removeEventListener("pointerdown", handleUnlockGesture);
      window.removeEventListener("keydown", handleUnlockGesture);
    };
  }, []);

  const handleEnableSoundClick = () => {
    unlockKitchenAudio().then((unlocked) => {
      if (unlocked) {
        setAudioStatus("unlocked");
        playKitchenBell({ force: true });
      }
    });
  };

  const pendingOrdersCount = summaryQuery.data?.pending_count ?? 0;
  const latestPendingOrders = useMemo(
    () => summaryQuery.data?.latest_pending_orders ?? [],
    [summaryQuery.data]
  );

  const seenOrderIdsRef = useRef(new Set());
  const seenRestaurantIdRef = useRef(activeRestaurantId);
  const hasLoadedSummaryRef = useRef(false);
  const [dismissedAlert, setDismissedAlert] = useState(null);

  useEffect(() => {
    if (seenRestaurantIdRef.current !== activeRestaurantId) {
      seenRestaurantIdRef.current = activeRestaurantId;
      seenOrderIdsRef.current = new Set();
      hasLoadedSummaryRef.current = false;
    }

    if (!summaryQuery.data) {
      return;
    }
    const incomingIds = latestPendingOrders.map((order) => order.id);
    if (!hasLoadedSummaryRef.current) {
      hasLoadedSummaryRef.current = true;
      incomingIds.forEach((id) => seenOrderIdsRef.current.add(id));
      return;
    }

    const newlyArrived = latestPendingOrders.filter(
      (order) => !seenOrderIdsRef.current.has(order.id)
    );
    if (newlyArrived.length > 0) {
      newlyArrived.forEach((order) => seenOrderIdsRef.current.add(order.id));
      playKitchenBell();
    }
  }, [activeRestaurantId, summaryQuery.data, latestPendingOrders]);

  const alertOrder = useMemo(() => {
    if (latestPendingOrders.length === 0) {
      return null;
    }
    const newest = latestPendingOrders[0];
    if (
      dismissedAlert &&
      dismissedAlert.restaurantId === activeRestaurantId &&
      dismissedAlert.orderId === newest.id
    ) {
      return null;
    }
    return newest;
  }, [latestPendingOrders, dismissedAlert, activeRestaurantId]);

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
                {to === "/staff/kitchen" && pendingOrdersCount > 0 && (
                  <span
                    className="staff-nav__badge"
                    aria-label={`${pendingOrdersCount} new orders`}
                  >
                    {pendingOrdersCount}
                  </span>
                )}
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
        {soundEnabled && audioStatus === "locked" && (
          <div className="staff-kitchen-toast staff-kitchen-toast--warning no-print" role="status">
            <div className="staff-kitchen-toast__copy">
              <span className="staff-kitchen-toast__badge staff-kitchen-toast__badge--warning">
                <Volume2 size={14} aria-hidden="true" />
                <span>Tap to Enable Sound</span>
              </span>
              <p className="staff-kitchen-toast__text">
                Browser autoplay is muted until you tap once—enable sound so new orders ring
                audibly.
              </p>
            </div>
            <div className="staff-kitchen-toast__actions">
              <Button
                onPointerDown={(event) => event.stopPropagation()}
                onClick={handleEnableSoundClick}
              >
                Enable Sound
              </Button>
            </div>
          </div>
        )}
        {alertOrder && !location.pathname.startsWith("/staff/kitchen") && (
          <div className="staff-kitchen-toast" role="status" aria-live="polite">
            <div className="staff-kitchen-toast__copy">
              <span className="staff-kitchen-toast__badge">
                <BellRing size={14} aria-hidden="true" />
                <span>New Order #{alertOrder.order_number}</span>
              </span>
              <p className="staff-kitchen-toast__text">{formatOrderAlertSummary(alertOrder)}</p>
            </div>
            <div className="staff-kitchen-toast__actions">
              <Link to={`/staff/kitchen${navSuffix}`} className="sm-btn sm-btn--primary">
                Open Kitchen
              </Link>
              <button
                type="button"
                className="staff-kitchen-toast__dismiss"
                onClick={() =>
                  setDismissedAlert({
                    restaurantId: activeRestaurantId,
                    orderId: alertOrder.id,
                  })
                }
                aria-label="Dismiss order alert"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
        <StaffRealtimeProvider
          restaurantId={activeRestaurantId}
          status={realtimeStatus}
          isConnected={isRealtimeConnected}
        >
          {children || <Outlet />}
        </StaffRealtimeProvider>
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
