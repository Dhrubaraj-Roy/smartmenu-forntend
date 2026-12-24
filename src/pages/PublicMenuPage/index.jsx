import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, DoorClosed, ShoppingBag } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";

import Button from "@/components/Button";
import CategoryGrid from "@/components/CategoryGrid";
import MadeByBadge from "@/components/MadeByBadge";
import SeasonalBackdrop from "@/components/SeasonalBackdrop";
import { DIETARY_TYPES, DIETARY_LABELS } from "@/constants/dietaryTypes";
import { shouldShowAttribution } from "@/helpers/restaurant";
import { formatOrderDishesSummary, getTableOrderStatusMeta } from "@/helpers/tableOrders";
import { useDebounce } from "@/hooks/useDebounce";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import CategoryModal from "@/pages/PublicMenuPage/components/CategoryModal";
import MenuFilters from "@/pages/PublicMenuPage/components/MenuFilters";
import MenuHeader from "@/pages/PublicMenuPage/components/MenuHeader";
import MenuSkeleton from "@/pages/PublicMenuPage/components/MenuSkeleton";
import SearchResultsView from "@/pages/PublicMenuPage/components/SearchResultsView";
import SpecialsSpotlight from "@/pages/PublicMenuPage/components/SpecialsSpotlight";
import TableOrderDrawer from "@/pages/PublicMenuPage/components/TableOrderDrawer";
import {
  buildLiveSyncQueryOptions,
  CUSTOMER_ORDER_POLL_INTERVAL_MS,
  fetchPublicMenu,
  fetchPublicTableOrders,
  menuQueryKeys,
  PUBLIC_MENU_POLL_INTERVAL_MS,
  recordPublicMenuVisit,
  submitPublicTableOrder,
  usePublicMenuRealtimeSync,
} from "@/services/menu";
import "./styles.css";

const VALID_DIETARY = new Set(Object.values(DIETARY_TYPES));
const VALID_TABLE_RE = /^[A-Za-z0-9-]{1,20}$/;
const VISIT_TTL_MS = 30 * 60 * 1000;
const TABLE_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_ORDER_TOTAL_ITEMS = 50;

const inMemoryOrderTokens = new Map();
const inMemoryCarts = new Map();

function generateClientUuid() {
  if (typeof window !== "undefined" && typeof window.crypto?.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
}

function getSessionVisitorToken() {
  try {
    const key = "sm_visitor_token";
    let token = window.sessionStorage.getItem(key);
    if (!token) {
      token = generateClientUuid();
      window.sessionStorage.setItem(key, token);
    }
    return token;
  } catch {
    return "";
  }
}

function getTableOrderToken(slug, tableNumber) {
  if (!slug || !tableNumber) {
    return "";
  }
  const key = `sm_table_order_token:${slug}:${tableNumber}`;
  const now = Date.now();

  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (
          parsed?.token &&
          parsed.token.length >= 16 &&
          (!parsed.expiresAt || parsed.expiresAt > now)
        ) {
          inMemoryOrderTokens.set(key, parsed.token);
          return parsed.token;
        }
      } catch {
        // Ignore malformed legacy entry and replace below
      }
    }

    const legacySessionToken = window.sessionStorage?.getItem(key);
    const token =
      legacySessionToken && legacySessionToken.length >= 16
        ? legacySessionToken
        : generateClientUuid();
    window.localStorage.setItem(
      key,
      JSON.stringify({ token, expiresAt: now + TABLE_SESSION_TTL_MS })
    );
    return token;
  } catch {
    const existing = inMemoryOrderTokens.get(key);
    if (existing && existing.length >= 16) {
      return existing;
    }
    const fallbackToken = generateClientUuid();
    inMemoryOrderTokens.set(key, fallbackToken);
    return fallbackToken;
  }
}

function loadStoredCart(slug, tableNumber) {
  if (!slug || !tableNumber) {
    return [];
  }
  const key = `sm_table_cart:${slug}:${tableNumber}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    if (Array.isArray(parsed?.items) && (!parsed.expiresAt || parsed.expiresAt > Date.now())) {
      return parsed.items;
    }
    return [];
  } catch {
    return inMemoryCarts.get(key) || [];
  }
}

function saveStoredCart(slug, tableNumber, items) {
  if (!slug || !tableNumber) {
    return;
  }
  const key = `sm_table_cart:${slug}:${tableNumber}`;
  inMemoryCarts.set(key, items);
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({ items, expiresAt: Date.now() + TABLE_SESSION_TTL_MS })
    );
  } catch {
    // Keep in-memory copy when storage is unavailable
  }
}

function shouldRecordSessionVisit(slug) {
  try {
    const key = `sm_visit:${slug}`;
    const lastRecorded = Number(window.sessionStorage.getItem(key) || 0);
    const now = Date.now();
    if (lastRecorded && now - lastRecorded < VISIT_TTL_MS) {
      return false;
    }
    window.sessionStorage.setItem(key, String(now));
    return true;
  } catch {
    return true;
  }
}

function countSectionItems(categories = []) {
  return categories.reduce((sum, category) => sum + (category.items?.length || 0), 0);
}

const PublicMenuPageContent = () => {
  const { slug, tableNumber: rawTableNumber } = useParams();
  const hasTableParam = rawTableNumber !== undefined;
  const normalizedTableNumber = hasTableParam ? String(rawTableNumber).trim().toUpperCase() : "";
  const isTableParamValid = !hasTableParam || VALID_TABLE_RE.test(normalizedTableNumber);
  const activeTableNumber = hasTableParam && isTableParamValid ? normalizedTableNumber : "";

  const location = useLocation();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawDietary = searchParams.get("dietary_type") || "";
  const dietaryType = VALID_DIETARY.has(rawDietary) ? rawDietary : "";
  const isSpecialOnly = searchParams.get("is_special") === "true";
  const urlSearch = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [activeView, setActiveView] = useState("available");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isHeaderScrolledOut, setIsHeaderScrolledOut] = useState(false);
  const headerSentinelRef = useRef(null);
  const debouncedSearch = useDebounce(searchInput, 250);

  const [cartItems, setCartItems] = useState(() => loadStoredCart(slug, activeTableNumber));
  const [customerNote, setCustomerNote] = useState("");
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false);
  const [orderDrawerTab, setOrderDrawerTab] = useState("cart");
  const [orderSuccessMessage, setOrderSuccessMessage] = useState("");
  const [orderErrorMessage, setOrderErrorMessage] = useState("");
  const idempotencyKeyRef = useRef("");

  const orderClientToken = useMemo(
    () => getTableOrderToken(slug, activeTableNumber),
    [slug, activeTableNumber]
  );

  useEffect(() => {
    saveStoredCart(slug, activeTableNumber, cartItems);
  }, [slug, activeTableNumber, cartItems]);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlSearch) {
      return;
    }

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set("search", trimmed);
        } else {
          next.delete("search");
        }
        return next;
      },
      { replace: true }
    );
  }, [debouncedSearch, urlSearch, setSearchParams]);

  const queryFilters = useMemo(
    () => ({
      dietary_type: dietaryType || undefined,
      is_special: isSpecialOnly ? true : undefined,
      search: urlSearch || undefined,
    }),
    [dietaryType, isSpecialOnly, urlSearch]
  );

  const hasActiveFilters = Boolean(dietaryType || isSpecialOnly || searchInput.trim());

  const { isConnected: isRealtimeConnected } = usePublicMenuRealtimeSync({
    slug,
    tableNumber: activeTableNumber,
    enabled: Boolean(slug) && isTableParamValid,
  });

  const {
    data: menu,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["public-menu", slug, queryFilters],
    queryFn: ({ signal }) => fetchPublicMenu(slug, queryFilters, { signal }),
    enabled: Boolean(slug) && isTableParamValid,
    placeholderData: (previousData) => previousData,
    ...buildLiveSyncQueryOptions(PUBLIC_MENU_POLL_INTERVAL_MS, {
      streamConnected: isRealtimeConnected,
    }),
  });

  const tableOrdersQuery = useQuery({
    queryKey: menuQueryKeys.publicTableOrders(slug, activeTableNumber),
    queryFn: ({ signal }) =>
      fetchPublicTableOrders(slug, activeTableNumber, orderClientToken, { signal }),
    enabled: Boolean(slug && activeTableNumber && menu?.slug && orderClientToken),
    ...buildLiveSyncQueryOptions(CUSTOMER_ORDER_POLL_INTERVAL_MS, {
      streamConnected: isRealtimeConnected,
    }),
  });

  const submitOrderMutation = useMutation({
    mutationFn: (payload) => submitPublicTableOrder(slug, activeTableNumber, payload),
    onSuccess: (createdOrder) => {
      setCartItems([]);
      setCustomerNote("");
      idempotencyKeyRef.current = "";
      setOrderErrorMessage("");
      setOrderSuccessMessage(
        `Order #${createdOrder.order_number} sent to the kitchen for Table ${activeTableNumber}!`
      );
      setOrderDrawerTab("orders");
      queryClient.invalidateQueries({
        queryKey: menuQueryKeys.publicTableOrders(slug, activeTableNumber),
      });
    },
    onError: (err) => {
      setOrderSuccessMessage("");
      setOrderErrorMessage(err?.message || "Could not send your order. Please try again.");
    },
  });

  const rawSrc = searchParams.get("src") || "";
  const resolvedTableSource = rawSrc === "qr" || rawSrc === "nfc" ? rawSrc : "";
  const visitSourceRef = useRef(resolvedTableSource || "direct");

  useEffect(() => {
    if (!menu?.slug) {
      return;
    }

    const source = resolvedTableSource || visitSourceRef.current;
    if (rawSrc) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("src");
          return next;
        },
        { replace: true }
      );
    }

    if (!shouldRecordSessionVisit(menu.slug)) {
      return;
    }

    recordPublicMenuVisit(menu.slug, {
      source,
      clientToken: getSessionVisitorToken(),
    }).catch(() => {});
  }, [menu?.slug, rawSrc, resolvedTableSource, setSearchParams]);

  useEffect(() => {
    if (!menu?.name) {
      return undefined;
    }

    const previousTitle = document.title;
    document.title = `${menu.name} — Smart Menu`;
    return () => {
      document.title = previousTitle;
    };
  }, [menu?.name]);

  useEffect(() => {
    const target = headerSentinelRef.current;
    if (
      !target ||
      typeof window === "undefined" ||
      typeof window.IntersectionObserver !== "function"
    ) {
      return undefined;
    }

    const observer = new window.IntersectionObserver(
      ([entry]) => {
        setIsHeaderScrolledOut(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
      setIsHeaderScrolledOut(false);
    };
  }, [slug, isLoading]);

  const isRestaurantOpen = menu?.is_open ?? true;
  const isTableOrderingEnabled = menu?.table_ordering_enabled ?? true;
  const canOrderFromTable = Boolean(
    activeTableNumber && isRestaurantOpen && isTableOrderingEnabled
  );

  const cartQuantities = useMemo(() => {
    const map = {};
    for (const entry of cartItems) {
      map[entry.id] = entry.quantity;
    }
    return map;
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const handleAddItem = useCallback((item) => {
    idempotencyKeyRef.current = "";
    setOrderErrorMessage("");
    setOrderSuccessMessage("");
    setCartItems((prev) => {
      const totalQty = prev.reduce((sum, entry) => sum + entry.quantity, 0);
      if (totalQty >= MAX_ORDER_TOTAL_ITEMS) {
        return prev;
      }
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: Math.min(MAX_ORDER_TOTAL_ITEMS, entry.quantity + 1) }
            : entry
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          dietary_type: item.dietary_type,
          quantity: 1,
        },
      ];
    });
  }, []);

  const handleDecreaseItem = useCallback((item) => {
    idempotencyKeyRef.current = "";
    setOrderErrorMessage("");
    setCartItems((prev) =>
      prev
        .map((entry) => (entry.id === item.id ? { ...entry, quantity: entry.quantity - 1 } : entry))
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((itemId) => {
    idempotencyKeyRef.current = "";
    setCartItems((prev) => prev.filter((entry) => entry.id !== itemId));
  }, []);

  const handleClearCart = useCallback(() => {
    idempotencyKeyRef.current = "";
    setCartItems([]);
  }, []);

  const handleSubmitTableOrder = () => {
    if (!canOrderFromTable || cartItems.length === 0 || submitOrderMutation.isPending) {
      return;
    }
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = generateClientUuid();
    }
    submitOrderMutation.mutate({
      items: cartItems.map((entry) => ({
        menu_item_id: entry.id,
        quantity: entry.quantity,
      })),
      customer_note: customerNote.trim(),
      client_token: orderClientToken,
      idempotency_key: idempotencyKeyRef.current,
    });
  };
  const availableCategories = useMemo(() => menu?.available_today || [], [menu]);
  const allCategories = useMemo(() => menu?.all_dishes || [], [menu]);
  const activeCategories = useMemo(() => {
    if (activeView === "available") {
      return isRestaurantOpen ? availableCategories : [];
    }
    return allCategories;
  }, [activeView, allCategories, availableCategories, isRestaurantOpen]);

  const selectedCategory = useMemo(
    () => activeCategories.find((category) => category.id === selectedCategoryId) || null,
    [activeCategories, selectedCategoryId]
  );

  const activeFilterLabel = useMemo(() => {
    const parts = [];
    if (dietaryType) {
      parts.push(DIETARY_LABELS[dietaryType] || dietaryType);
    }
    if (isSpecialOnly) {
      parts.push("Chef's Specials");
    }
    return parts.join(" · ");
  }, [dietaryType, isSpecialOnly]);

  const handleDietaryChange = (nextDietary) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextDietary) {
          next.set("dietary_type", nextDietary);
        } else {
          next.delete("dietary_type");
        }
        return next;
      },
      { replace: true }
    );
  };

  const handleSpecialToggle = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (isSpecialOnly) {
          next.delete("is_special");
        } else {
          next.set("is_special", "true");
        }
        return next;
      },
      { replace: true }
    );
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSearchParams({}, { replace: true });
  };

  if (hasTableParam && !isTableParamValid) {
    return (
      <BrandedCardLayout compact>
        <span className="sm-badge">Invalid Table Link</span>
        <h1 className="sm-card-title public-menu-state__title">Invalid table number</h1>
        <p className="sm-card-subtitle">
          Please scan the QR code on your table again or browse the general menu.
        </p>
        <div className="public-menu-state__actions">
          <Link to={`/menu/${encodeURIComponent(slug || "")}`} className="sm-btn sm-btn--primary">
            View restaurant menu
          </Link>
        </div>
      </BrandedCardLayout>
    );
  }

  if (isLoading) {
    return (
      <main className="public-menu-shell">
        <SeasonalBackdrop variant="adaptive" />
        <div className="public-menu-stack">
          <MenuSkeleton />
        </div>
      </main>
    );
  }

  if (isError && error?.status === 404) {
    return (
      <BrandedCardLayout compact>
        <span className="sm-badge">Menu Unavailable</span>
        <h1 className="sm-card-title public-menu-state__title">Restaurant menu not found</h1>
        <p className="sm-card-subtitle">
          This restaurant link may be incorrect or temporarily inactive.
        </p>
        <div className="public-menu-state__actions">
          <Link to="/" className="sm-btn sm-btn--primary">
            Go home
          </Link>
        </div>
      </BrandedCardLayout>
    );
  }

  if (isError) {
    return (
      <BrandedCardLayout compact>
        <span className="sm-badge">Connection Issue</span>
        <h1 className="sm-card-title public-menu-state__title">Could not load menu</h1>
        <p className="sm-card-subtitle">{error?.message || "Please try again in a moment."}</p>
        <div className="public-menu-state__actions">
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      </BrandedCardLayout>
    );
  }

  const availableCount = isRestaurantOpen ? countSectionItems(availableCategories) : 0;
  const totalCount = countSectionItems(allCategories);
  const nothingMatchedAtAll = availableCategories.length === 0 && allCategories.length === 0;
  const isSearchMode = Boolean(urlSearch.trim());

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tableOrdersData = tableOrdersQuery.data || null;
  const activeOrders = tableOrdersData?.orders || [];
  const lastPaidBill = tableOrdersData?.last_paid_bill || null;
  const activeOrdersCount = activeOrders.length;
  const latestOrder = activeOrders[0] || null;
  const latestOrderStatusMeta = latestOrder ? getTableOrderStatusMeta(latestOrder.status) : null;
  const isCartLimitReached = cartCount >= MAX_ORDER_TOTAL_ITEMS;
  const showFloatingOrderBar = Boolean(
    activeTableNumber && (cartCount > 0 || activeOrdersCount > 0)
  );

  return (
    <main
      className={`public-menu-shell ${showFloatingOrderBar ? "public-menu-shell--with-bar" : ""}`.trim()}
    >
      <SeasonalBackdrop variant="adaptive" />
      <div className="public-menu-stack">
        <div ref={headerSentinelRef}>
          <MenuHeader
            name={menu.name}
            slug={menu.slug || slug}
            description={menu.description}
            availableCount={availableCount}
            totalCount={totalCount}
            categoryCount={allCategories.length}
            restaurant={menu}
            tableNumber={activeTableNumber}
          />
        </div>

        {activeTableNumber && isRestaurantOpen && (
          <section className="public-menu-table-banner" aria-label="Table ordering active">
            <div className="public-menu-table-banner__top">
              <div className="public-menu-table-banner__copy">
                <h2 className="public-menu-table-banner__title">
                  Ordering for Table {activeTableNumber}
                </h2>
                <p className="public-menu-table-banner__subtitle">
                  {isTableOrderingEnabled
                    ? "Tap + Add on any dish available today to send your order to the kitchen."
                    : "Table ordering is currently paused. You can browse the menu below."}
                </p>
              </div>
              {(activeOrdersCount > 0 || lastPaidBill) && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setOrderDrawerTab("orders");
                    setIsOrderDrawerOpen(true);
                  }}
                >
                  <ClipboardList size={15} aria-hidden="true" />
                  <span>
                    {activeOrdersCount > 0 ? `My Orders (${activeOrdersCount})` : "Past Order"}
                  </span>
                </Button>
              )}
            </div>

            {activeOrdersCount > 0 ? (
              <div
                className="public-menu-order-status-strip"
                role="status"
                aria-live="polite"
                aria-label="Live table order status"
              >
                {activeOrders.map((order) => {
                  const statusMeta = getTableOrderStatusMeta(order.status);
                  const dishesText = formatOrderDishesSummary(order, 3);
                  return (
                    <button
                      key={order.id}
                      type="button"
                      className="public-menu-order-status-chip"
                      onClick={() => {
                        setOrderDrawerTab("orders");
                        setIsOrderDrawerOpen(true);
                      }}
                    >
                      <span className={`table-order-status table-order-status--${statusMeta.tone}`}>
                        Order #{order.order_number} · {statusMeta.label}
                      </span>
                      {dishesText && (
                        <span className="public-menu-order-status-chip__dishes">{dishesText}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              lastPaidBill && (
                <div className="public-menu-order-status-strip" role="status" aria-live="polite">
                  <button
                    type="button"
                    className="public-menu-order-status-chip"
                    onClick={() => {
                      setOrderDrawerTab("orders");
                      setIsOrderDrawerOpen(true);
                    }}
                  >
                    <span className="table-order-status table-order-status--success">
                      Previous Visit Settled
                    </span>
                    <span className="public-menu-order-status-chip__dishes">
                      Ready for a new order whenever you are
                    </span>
                  </button>
                </div>
              )
            )}
          </section>
        )}

        {!isRestaurantOpen && (
          <section className="public-menu-closed-banner" role="status" aria-live="polite">
            <div className="public-menu-closed-banner__copy">
              <div className="public-menu-closed-banner__title-row">
                <DoorClosed
                  size={18}
                  className="public-menu-closed-banner__icon"
                  aria-hidden="true"
                />
                <h2 className="public-menu-closed-banner__title">
                  {menu.name} is currently closed
                </h2>
              </div>
              <p className="public-menu-closed-banner__subtitle">
                We&apos;re not serving right now. You can still browse the full menu below — this
                page updates automatically when we reopen.
              </p>
            </div>
          </section>
        )}

        <MenuFilters
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          dietaryType={dietaryType}
          onDietaryChange={handleDietaryChange}
          isSpecialOnly={isSpecialOnly}
          onSpecialToggle={handleSpecialToggle}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          isFetching={isFetching}
          stickyRestaurant={
            isHeaderScrolledOut
              ? {
                  name: menu.name,
                  slug: menu.slug || slug,
                  logoSrc: menu.logo_url || menu.logo || null,
                  isOpen: isRestaurantOpen,
                  availableCount,
                  onScrollTop: handleScrollToTop,
                }
              : null
          }
        />

        {nothingMatchedAtAll ? (
          <section className="sm-card public-menu-empty" aria-live="polite">
            <h2 className="public-menu-empty__title">
              {hasActiveFilters ? "No dishes match your filters" : "No active dishes yet"}
            </h2>
            <p className="sm-card-subtitle">
              {hasActiveFilters
                ? "Try clearing your search or switching dietary filters."
                : "Check back shortly for today's menu."}
            </p>
            {hasActiveFilters && (
              <Button className="public-menu-empty__btn" onClick={handleClearFilters}>
                Clear filters
              </Button>
            )}
          </section>
        ) : (
          <section className="public-menu-browser" aria-label="Menu categories">
            <div className="public-menu-tabs" role="tablist" aria-label="Menu availability view">
              <button
                type="button"
                role="tab"
                id="tab-available"
                aria-selected={activeView === "available"}
                className={`public-menu-tab ${activeView === "available" ? "public-menu-tab--active" : ""}`.trim()}
                onClick={() => {
                  setActiveView("available");
                  setSelectedCategoryId(null);
                }}
              >
                <span>Available Today</span>
                <span className="public-menu-tab__count">{availableCount}</span>
              </button>

              <button
                type="button"
                role="tab"
                id="tab-all"
                aria-selected={activeView === "all"}
                className={`public-menu-tab ${activeView === "all" ? "public-menu-tab--active" : ""}`.trim()}
                onClick={() => {
                  setActiveView("all");
                  setSelectedCategoryId(null);
                }}
              >
                <span>All Dishes</span>
                <span className="public-menu-tab__count">{totalCount}</span>
              </button>
            </div>

            <div
              role="tabpanel"
              aria-labelledby={activeView === "available" ? "tab-available" : "tab-all"}
              className="public-menu-tabpanel"
            >
              {activeCategories.length === 0 ? (
                <div className="sm-card public-menu-empty" aria-live="polite">
                  <h2 className="public-menu-empty__title">
                    {!isRestaurantOpen
                      ? "Restaurant is currently closed"
                      : hasActiveFilters
                        ? "No dishes available today match these filters"
                        : "No dishes marked available yet"}
                  </h2>
                  <p className="sm-card-subtitle">
                    {!isRestaurantOpen
                      ? "Today's live service is paused while we are closed — browse the full menu instead."
                      : hasActiveFilters
                        ? "You can switch to All Dishes to inspect matching items on the full menu."
                        : "No dishes are marked available today right now — browse the full menu instead."}
                  </p>
                  <Button
                    className="public-menu-empty__btn"
                    variant="outline"
                    onClick={() => setActiveView("all")}
                  >
                    Browse All Dishes ({totalCount})
                  </Button>
                </div>
              ) : isSearchMode ? (
                <SearchResultsView
                  categories={activeCategories}
                  currency={menu.currency}
                  searchQuery={urlSearch}
                  canOrder={canOrderFromTable}
                  cartQuantities={cartQuantities}
                  isCartLimitReached={isCartLimitReached}
                  onAddItem={handleAddItem}
                  onDecreaseItem={handleDecreaseItem}
                />
              ) : (
                <div className="public-menu-browse-flow">
                  {activeView === "available" && !hasActiveFilters && (
                    <SpecialsSpotlight
                      categories={availableCategories}
                      currency={menu.currency}
                      canOrder={canOrderFromTable}
                      cartQuantities={cartQuantities}
                      isCartLimitReached={isCartLimitReached}
                      onAddItem={handleAddItem}
                      onDecreaseItem={handleDecreaseItem}
                      onOpenCategory={(category) => setSelectedCategoryId(category.id)}
                    />
                  )}

                  <div className="public-menu-categories-heading">
                    <div>
                      <h2 className="public-menu-categories-heading__title">Browse by Category</h2>
                      <p className="public-menu-categories-heading__subtitle">
                        Tap any category box to explore dishes and prices
                      </p>
                    </div>
                  </div>

                  <CategoryGrid
                    categories={activeCategories}
                    currency={menu.currency}
                    showAvailabilitySummary={activeView === "all"}
                    onSelectCategory={(category) => setSelectedCategoryId(category.id)}
                  />
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      <CategoryModal
        key={selectedCategory?.id ?? "closed"}
        category={selectedCategory}
        categories={activeCategories}
        currency={menu.currency}
        activeFilterLabel={activeFilterLabel}
        canOrder={canOrderFromTable}
        cartQuantities={cartQuantities}
        isCartLimitReached={isCartLimitReached}
        onAddItem={handleAddItem}
        onDecreaseItem={handleDecreaseItem}
        onSelectCategory={(category) => setSelectedCategoryId(category.id)}
        onClose={() => setSelectedCategoryId(null)}
      />

      {showFloatingOrderBar && (
        <div className="table-order-bar" role="region" aria-label="Table order summary">
          <div className="table-order-bar__summary">
            <span className="table-order-bar__title">
              {cartCount > 0
                ? `Table ${activeTableNumber} · ${cartCount} ${cartCount === 1 ? "dish" : "dishes"} in cart`
                : `Table ${activeTableNumber} · Order #${latestOrder.order_number}: ${latestOrderStatusMeta.label}`}
            </span>
            <span className="table-order-bar__meta">
              {cartCount > 0
                ? activeOrdersCount > 0
                  ? `${activeOrdersCount} active ${activeOrdersCount === 1 ? "order" : "orders"} · Latest: ${latestOrderStatusMeta.label}`
                  : "Tap Review Order to send to kitchen"
                : formatOrderDishesSummary(latestOrder, 3) ||
                  `${activeOrdersCount} active ${activeOrdersCount === 1 ? "order" : "orders"}`}
            </span>
          </div>
          <div className="table-order-bar__actions">
            {cartCount > 0 ? (
              <>
                {activeOrdersCount > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setOrderDrawerTab("orders");
                      setIsOrderDrawerOpen(true);
                    }}
                  >
                    <ClipboardList size={15} aria-hidden="true" />
                    <span>My Orders ({activeOrdersCount})</span>
                  </Button>
                )}
                <Button
                  onClick={() => {
                    setOrderDrawerTab("cart");
                    setIsOrderDrawerOpen(true);
                  }}
                >
                  <ShoppingBag size={15} aria-hidden="true" />
                  <span>Review Order</span>
                </Button>
              </>
            ) : (
              <Button
                onClick={() => {
                  setOrderDrawerTab("orders");
                  setIsOrderDrawerOpen(true);
                }}
              >
                <ClipboardList size={15} aria-hidden="true" />
                <span>Track Orders ({activeOrdersCount})</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {activeTableNumber && (
        <TableOrderDrawer
          isOpen={isOrderDrawerOpen}
          onClose={() => setIsOrderDrawerOpen(false)}
          activeTab={orderDrawerTab}
          onTabChange={setOrderDrawerTab}
          tableNumber={activeTableNumber}
          restaurantName={menu.name}
          cartItems={cartItems}
          customerNote={customerNote}
          onCustomerNoteChange={setCustomerNote}
          onAddItem={handleAddItem}
          onDecreaseItem={handleDecreaseItem}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onSubmitOrder={handleSubmitTableOrder}
          isSubmitting={submitOrderMutation.isPending}
          isCartLimitReached={isCartLimitReached}
          maxOrderItems={MAX_ORDER_TOTAL_ITEMS}
          submitError={orderErrorMessage}
          submitSuccessMessage={orderSuccessMessage}
          ordersData={tableOrdersData}
        />
      )}

      <MadeByBadge
        visible={shouldShowAttribution(menu)}
        redirectTo="/subscription"
        linkState={{ from: `${location.pathname}${location.search}` }}
      />
    </main>
  );
};

const PublicMenuPage = () => {
  const { slug, tableNumber } = useParams();
  return <PublicMenuPageContent key={`${slug || ""}:${tableNumber || ""}`} />;
};

export default PublicMenuPage;
