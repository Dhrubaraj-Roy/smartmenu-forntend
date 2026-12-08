import { useQuery } from "@tanstack/react-query";
import { DoorClosed, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";

import Button from "@/components/Button";
import CategoryGrid from "@/components/CategoryGrid";
import MadeByBadge from "@/components/MadeByBadge";
import SnowfallBackdrop from "@/components/SnowfallBackdrop";
import { DIETARY_TYPES, DIETARY_LABELS } from "@/constants/dietaryTypes";
import { shouldShowAttribution } from "@/helpers/restaurant";
import { useDebounce } from "@/hooks/useDebounce";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import CategoryModal from "@/pages/PublicMenuPage/components/CategoryModal";
import MenuFilters from "@/pages/PublicMenuPage/components/MenuFilters";
import MenuHeader from "@/pages/PublicMenuPage/components/MenuHeader";
import MenuSkeleton from "@/pages/PublicMenuPage/components/MenuSkeleton";
import SearchResultsView from "@/pages/PublicMenuPage/components/SearchResultsView";
import SpecialsSpotlight from "@/pages/PublicMenuPage/components/SpecialsSpotlight";
import {
  buildLiveSyncQueryOptions,
  fetchPublicMenu,
  PUBLIC_MENU_POLL_INTERVAL_MS,
  recordPublicMenuVisit,
} from "@/services/menu";
import "./styles.css";

const VALID_DIETARY = new Set(Object.values(DIETARY_TYPES));
const VISIT_TTL_MS = 30 * 60 * 1000;

function getSessionVisitorToken() {
  try {
    const key = "sm_visitor_token";
    let token = window.sessionStorage.getItem(key);
    if (!token) {
      token =
        typeof window.crypto?.randomUUID === "function"
          ? window.crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(key, token);
    }
    return token;
  } catch {
    return "";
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

const PublicMenuPage = () => {
  const { slug } = useParams();
  const location = useLocation();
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
    enabled: Boolean(slug),
    placeholderData: (previousData) => previousData,
    ...buildLiveSyncQueryOptions(PUBLIC_MENU_POLL_INTERVAL_MS),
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

  if (isLoading) {
    return (
      <main className="public-menu-shell">
        <MenuSkeleton />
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

  return (
    <main className="public-menu-shell">
      <SnowfallBackdrop variant="adaptive" />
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
          />
        </div>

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
                We&apos;re not serving right now. You can still browse the full menu below and
                refresh anytime to check when we reopen.
              </p>
            </div>
            <Button
              variant="outline"
              className="public-menu-closed-banner__refresh"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                size={14}
                className={isFetching ? "public-menu-spin" : ""}
                aria-hidden="true"
              />
              <span>{isFetching ? "Checking…" : "Refresh status"}</span>
            </Button>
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
                />
              ) : (
                <div className="public-menu-browse-flow">
                  {activeView === "available" && !hasActiveFilters && (
                    <SpecialsSpotlight
                      categories={availableCategories}
                      currency={menu.currency}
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
        onSelectCategory={(category) => setSelectedCategoryId(category.id)}
        onClose={() => setSelectedCategoryId(null)}
      />

      <MadeByBadge
        visible={shouldShowAttribution(menu)}
        redirectTo="/subscription"
        linkState={{ from: `${location.pathname}${location.search}` }}
      />
    </main>
  );
};

export default PublicMenuPage;
