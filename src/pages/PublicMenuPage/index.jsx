import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import Button from "@/components/Button";
import { DIETARY_TYPES } from "@/constants/dietaryTypes";
import { useDebounce } from "@/hooks/useDebounce";
import BrandedCardLayout from "@/layouts/BrandedCardLayout";
import MenuFilters from "@/pages/PublicMenuPage/components/MenuFilters";
import MenuHeader from "@/pages/PublicMenuPage/components/MenuHeader";
import MenuSection from "@/pages/PublicMenuPage/components/MenuSection";
import MenuSkeleton from "@/pages/PublicMenuPage/components/MenuSkeleton";
import { fetchPublicMenu } from "@/services/menu";
import "./styles.css";

const VALID_DIETARY = new Set(Object.values(DIETARY_TYPES));

function countSectionItems(categories = []) {
  return categories.reduce((sum, category) => sum + (category.items?.length || 0), 0);
}

const PublicMenuPage = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawDietary = searchParams.get("dietary_type") || "";
  const dietaryType = VALID_DIETARY.has(rawDietary) ? rawDietary : "";
  const isSpecialOnly = searchParams.get("is_special") === "true";
  const urlSearch = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(urlSearch);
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
  });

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

  const availableCategories = menu?.available_today || [];
  const allCategories = menu?.all_dishes || [];
  const availableCount = countSectionItems(availableCategories);
  const totalCount = countSectionItems(allCategories);
  const nothingMatchedAtAll = availableCategories.length === 0 && allCategories.length === 0;

  return (
    <main className="public-menu-shell">
      <div className="public-menu-stack">
        <MenuHeader
          name={menu.name}
          description={menu.description}
          availableCount={availableCount}
          totalCount={totalCount}
        />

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
          <>
            <MenuSection
              idPrefix="available-today"
              title="Available Today"
              subtitle="Fresh from the kitchen right now"
              categories={availableCategories}
              currency={menu.currency}
              emptyNotice={
                hasActiveFilters
                  ? "No dishes available today match these filters. Scroll below to check the full menu."
                  : "No dishes are marked available today right now — browse the full menu below."
              }
            />

            <hr className="public-menu-divider" />

            <MenuSection
              idPrefix="all-dishes"
              title="All Dishes"
              subtitle="Complete restaurant menu"
              categories={allCategories}
              currency={menu.currency}
            />
          </>
        )}
      </div>
    </main>
  );
};

export default PublicMenuPage;
