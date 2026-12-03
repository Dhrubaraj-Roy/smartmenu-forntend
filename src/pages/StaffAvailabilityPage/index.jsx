import { LayoutGrid, List } from "lucide-react";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import Button from "@/components/Button";
import CategoryGrid from "@/components/CategoryGrid";
import CategoryVisual from "@/components/CategoryVisual";
import { getCategoryVisual } from "@/helpers/categoryVisuals";
import useDebounce from "@/hooks/useDebounce";
import {
  bulkUpdateAvailability,
  fetchStaffCategories,
  fetchStaffItems,
  fetchStaffRestaurants,
  menuQueryKeys,
  toggleItemAvailability,
} from "@/services/menu";
import AvailabilityCategoryModal from "./components/AvailabilityCategoryModal";
import AvailabilityFilters from "./components/AvailabilityFilters";
import AvailabilityHeader from "./components/AvailabilityHeader";
import AvailabilityRow from "./components/AvailabilityRow";
import BoardSkeleton from "./components/BoardSkeleton";
import BulkActionBar from "./components/BulkActionBar";
import "./styles.css";

function groupItemsByCategory(items, categories) {
  const categoriesById = new Map(categories.map((cat) => [cat.id, cat]));
  const groupedMap = new Map();

  for (const item of items) {
    const categoryMeta = categoriesById.get(item.category);
    const groupKey = item.category;
    if (!groupedMap.has(groupKey)) {
      groupedMap.set(groupKey, {
        id: groupKey,
        name: categoryMeta?.name || "Menu Items",
        displayOrder: categoryMeta?.display_order ?? Number.MAX_SAFE_INTEGER,
        items: [],
      });
    }
    groupedMap.get(groupKey).items.push(item);
  }

  return Array.from(groupedMap.values()).sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    return a.name.localeCompare(b.name);
  });
}

const StaffAvailabilityPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [dietaryFilter, setDietaryFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [actionError, setActionError] = useState("");
  const [viewMode, setViewMode] = useState("boxes");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  const debouncedSearch = useDebounce(searchInput, 250);

  const restaurantsQuery = useQuery({
    queryKey: menuQueryKeys.staffRestaurants(),
    queryFn: ({ signal }) => fetchStaffRestaurants({ signal }),
  });

  const restaurants = useMemo(() => restaurantsQuery.data ?? [], [restaurantsQuery.data]);
  const requestedRestaurantId = searchParams.get("restaurant");

  const activeRestaurant = useMemo(() => {
    if (restaurants.length === 0) {
      return null;
    }
    return (
      restaurants.find((restaurant) => String(restaurant.id) === String(requestedRestaurantId)) ||
      restaurants[0]
    );
  }, [restaurants, requestedRestaurantId]);

  const activeRestaurantId = activeRestaurant?.id ?? null;

  const categoriesQuery = useQuery({
    queryKey: menuQueryKeys.staffCategories(activeRestaurantId),
    queryFn: ({ signal }) => fetchStaffCategories(activeRestaurantId, { signal }),
    enabled: activeRestaurantId !== null,
  });

  const itemFilters = useMemo(() => {
    const filters = { restaurant: activeRestaurantId };

    if (categoryFilter) {
      filters.category = Number(categoryFilter);
    }
    if (dietaryFilter) {
      filters.dietary_type = dietaryFilter;
    }
    if (availabilityFilter === "available") {
      filters.is_available_today = true;
    } else if (availabilityFilter === "unavailable") {
      filters.is_available_today = false;
    }
    if (debouncedSearch.trim()) {
      filters.search = debouncedSearch.trim();
    }

    return filters;
  }, [activeRestaurantId, availabilityFilter, categoryFilter, debouncedSearch, dietaryFilter]);

  const itemsQuery = useQuery({
    queryKey: menuQueryKeys.staffItems(activeRestaurantId, itemFilters),
    queryFn: ({ signal }) => fetchStaffItems(itemFilters, { signal }),
    enabled: activeRestaurantId !== null,
    placeholderData: (previousData) => previousData,
  });

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data]);

  const visibleItemIdSet = useMemo(() => new Set(items.map((item) => item.id)), [items]);
  const effectiveSelectedIds = useMemo(
    () => selectedIds.filter((id) => visibleItemIdSet.has(id)),
    [selectedIds, visibleItemIdSet]
  );

  const selectedIdSet = useMemo(() => new Set(effectiveSelectedIds), [effectiveSelectedIds]);
  const allVisibleSelected = items.length > 0 && effectiveSelectedIds.length === items.length;

  const groupedSections = useMemo(
    () => groupItemsByCategory(items, categories),
    [items, categories]
  );

  const selectedCategory = useMemo(
    () => groupedSections.find((section) => section.id === selectedCategoryId) || null,
    [groupedSections, selectedCategoryId]
  );

  const availableCount = useMemo(
    () => items.filter((item) => item.is_available_today).length,
    [items]
  );

  const hasActiveFilters = Boolean(
    searchInput.trim() || categoryFilter || dietaryFilter || availabilityFilter !== "all"
  );

  const singleToggleMutation = useMutation({
    mutationFn: ({ item, nextAvailable }) => toggleItemAvailability(item.id, nextAvailable),
    onMutate: async ({ item, nextAvailable }) => {
      setActionError("");
      const itemsRootKey = menuQueryKeys.staffItemsRoot(activeRestaurantId);
      await queryClient.cancelQueries({ queryKey: itemsRootKey });

      queryClient.setQueriesData({ queryKey: itemsRootKey }, (oldItems) => {
        if (!Array.isArray(oldItems)) {
          return oldItems;
        }
        return oldItems.map((entry) =>
          entry.id === item.id ? { ...entry, is_available_today: nextAvailable } : entry
        );
      });

      return {
        itemId: item.id,
        itemName: item.name,
        previousAvailable: item.is_available_today,
      };
    },
    onError: (error, _variables, context) => {
      if (context && activeRestaurantId !== null) {
        const itemsRootKey = menuQueryKeys.staffItemsRoot(activeRestaurantId);
        queryClient.setQueriesData({ queryKey: itemsRootKey }, (oldItems) => {
          if (!Array.isArray(oldItems)) {
            return oldItems;
          }
          return oldItems.map((entry) =>
            entry.id === context.itemId
              ? { ...entry, is_available_today: context.previousAvailable }
              : entry
          );
        });
      }
      const detail = error?.message || "Please try again.";
      setActionError(
        `Could not update ${context?.itemName || "dish"}. Reverted to previous state. (${detail})`
      );
    },
    onSettled: () => {
      if (activeRestaurantId !== null) {
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffItemsRoot(activeRestaurantId),
        });
      }
      if (activeRestaurant?.slug) {
        queryClient.invalidateQueries({ queryKey: ["public-menu", activeRestaurant.slug] });
      }
    },
  });

  const bulkMutation = useMutation({
    mutationFn: ({ itemIds, isAvailableToday }) =>
      bulkUpdateAvailability({ itemIds, isAvailableToday }),
    onMutate: async ({ itemIds, isAvailableToday }) => {
      setActionError("");
      const itemsRootKey = menuQueryKeys.staffItemsRoot(activeRestaurantId);
      await queryClient.cancelQueries({ queryKey: itemsRootKey });

      const targetIdSet = new Set(itemIds);
      const previousAvailabilityById = new Map();

      queryClient.setQueriesData({ queryKey: itemsRootKey }, (oldItems) => {
        if (!Array.isArray(oldItems)) {
          return oldItems;
        }
        return oldItems.map((entry) => {
          if (!targetIdSet.has(entry.id)) {
            return entry;
          }
          if (!previousAvailabilityById.has(entry.id)) {
            previousAvailabilityById.set(entry.id, entry.is_available_today);
          }
          return { ...entry, is_available_today: isAvailableToday };
        });
      });

      return { previousAvailabilityById };
    },
    onSuccess: () => {
      setSelectedIds([]);
    },
    onError: (error, _variables, context) => {
      if (context?.previousAvailabilityById && activeRestaurantId !== null) {
        const itemsRootKey = menuQueryKeys.staffItemsRoot(activeRestaurantId);
        queryClient.setQueriesData({ queryKey: itemsRootKey }, (oldItems) => {
          if (!Array.isArray(oldItems)) {
            return oldItems;
          }
          return oldItems.map((entry) => {
            if (!context.previousAvailabilityById.has(entry.id)) {
              return entry;
            }
            return {
              ...entry,
              is_available_today: context.previousAvailabilityById.get(entry.id),
            };
          });
        });
      }
      const detail = error?.message || "Please try again.";
      setActionError(`Bulk availability update failed. Changes were reverted. (${detail})`);
    },
    onSettled: () => {
      if (activeRestaurantId !== null) {
        queryClient.invalidateQueries({
          queryKey: menuQueryKeys.staffItemsRoot(activeRestaurantId),
        });
      }
      if (activeRestaurant?.slug) {
        queryClient.invalidateQueries({ queryKey: ["public-menu", activeRestaurant.slug] });
      }
    },
  });

  const handleSelectRestaurant = (nextId) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("restaurant", nextId);
    setSearchParams(nextParams, { replace: true });
    setCategoryFilter("");
    setSelectedIds([]);
    setSelectedCategoryId(null);
    setActionError("");
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setCategoryFilter("");
    setAvailabilityFilter("all");
    setDietaryFilter("");
  };

  const handleToggleSelectItem = (itemId) => {
    setSelectedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSelectCategoryItems = (categoryItemIds, shouldSelect) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of categoryItemIds) {
        if (shouldSelect) {
          next.add(id);
        } else {
          next.delete(id);
        }
      }
      return Array.from(next);
    });
  };

  const handleToggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((item) => item.id));
    }
  };

  const handleToggleSingleAvailability = (item) => {
    singleToggleMutation.mutate({
      item,
      nextAvailable: !item.is_available_today,
    });
  };

  const isItemUpdating = (itemId) =>
    (singleToggleMutation.isPending && singleToggleMutation.variables?.item?.id === itemId) ||
    bulkMutation.isPending;

  if (restaurantsQuery.isLoading) {
    return <BoardSkeleton />;
  }

  if (restaurantsQuery.isError) {
    return (
      <section className="sm-card staff-availability-state" aria-live="polite">
        <span className="sm-badge">Unable to load restaurants</span>
        <h1 className="sm-card-title staff-availability-state__title">
          Could not load your restaurant list
        </h1>
        <p className="sm-card-subtitle">
          {restaurantsQuery.error?.message || "Please check your connection and try again."}
        </p>
        <div className="staff-availability-state__actions">
          <Button onClick={() => restaurantsQuery.refetch()}>Try again</Button>
        </div>
      </section>
    );
  }

  if (restaurants.length === 0) {
    return (
      <section className="sm-card staff-availability-state">
        <span className="sm-badge">No Assignment</span>
        <h1 className="sm-card-title staff-availability-state__title">
          No restaurants assigned yet
        </h1>
        <p className="sm-card-subtitle">
          Ask an administrator to assign your staff account to one or more restaurants so you can
          manage daily dish availability.
        </p>
      </section>
    );
  }

  const showCategoryBoxes = !hasActiveFilters && viewMode === "boxes";

  return (
    <div className="staff-availability-board">
      <AvailabilityHeader
        restaurants={restaurants}
        activeRestaurant={activeRestaurant}
        onSelectRestaurant={handleSelectRestaurant}
        availableCount={availableCount}
        totalCount={items.length}
        isItemsLoading={itemsQuery.isLoading}
      />

      <AvailabilityFilters
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        categories={categories}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        availabilityFilter={availabilityFilter}
        onAvailabilityChange={setAvailabilityFilter}
        dietaryFilter={dietaryFilter}
        onDietaryChange={setDietaryFilter}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        visibleCount={items.length}
        allVisibleSelected={allVisibleSelected}
        onToggleSelectAllVisible={handleToggleSelectAllVisible}
        isFetching={itemsQuery.isFetching && !itemsQuery.isLoading}
      />

      {!hasActiveFilters && items.length > 0 && (
        <div className="staff-view-bar">
          <p className="staff-view-bar__hint">
            {showCategoryBoxes
              ? "Click any category box to toggle dishes or mark an entire section"
              : "Showing all dishes in a flat list"}
          </p>
          <div className="staff-view-tabs" role="tablist" aria-label="Availability board view">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "boxes"}
              className={`staff-view-tab ${viewMode === "boxes" ? "staff-view-tab--active" : ""}`.trim()}
              onClick={() => setViewMode("boxes")}
            >
              <LayoutGrid size={14} aria-hidden="true" />
              <span>Category boxes</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "list"}
              className={`staff-view-tab ${viewMode === "list" ? "staff-view-tab--active" : ""}`.trim()}
              onClick={() => {
                setViewMode("list");
                setSelectedCategoryId(null);
              }}
            >
              <List size={14} aria-hidden="true" />
              <span>All dishes list</span>
            </button>
          </div>
        </div>
      )}

      {actionError && (
        <div className="sm-alert-error staff-availability-alert" role="alert">
          <span>{actionError}</span>
          <button
            type="button"
            className="staff-availability-alert__dismiss"
            onClick={() => setActionError("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {itemsQuery.isLoading ? (
        <BoardSkeleton />
      ) : itemsQuery.isError ? (
        <section className="sm-card staff-availability-state" aria-live="polite">
          <h2 className="sm-card-title">Could not load dishes</h2>
          <p className="sm-card-subtitle">
            {itemsQuery.error?.message || "Please refresh and try again."}
          </p>
          <div className="staff-availability-state__actions">
            <Button onClick={() => itemsQuery.refetch()}>Retry</Button>
          </div>
        </section>
      ) : items.length === 0 ? (
        <section className="sm-card staff-availability-state">
          <h2 className="staff-availability-state__empty-title">
            {hasActiveFilters ? "No dishes match your filters" : "No dishes added to this menu yet"}
          </h2>
          <p className="sm-card-subtitle">
            {hasActiveFilters
              ? "Try clearing your search or status filters to see all dishes."
              : "Add categories and dishes in the Menu & QR section to manage daily availability."}
          </p>
          {hasActiveFilters && (
            <div className="staff-availability-state__actions">
              <Button variant="secondary" onClick={handleClearFilters}>
                Clear filters
              </Button>
            </div>
          )}
        </section>
      ) : showCategoryBoxes ? (
        <CategoryGrid
          categories={groupedSections}
          currency={activeRestaurant?.currency || "INR"}
          alwaysShowAvailabilityBadge
          ctaLabel="Manage"
          onSelectCategory={(category) => setSelectedCategoryId(category.id)}
        />
      ) : (
        <div className="staff-availability-sections">
          {groupedSections.map((section) => {
            const visual = getCategoryVisual(section.name);
            return (
              <section
                key={section.id}
                className="staff-availability-section"
                aria-labelledby={`staff-category-${section.id}`}
              >
                <div className="staff-availability-section__head">
                  <div className="staff-availability-section__identity">
                    <div className="staff-availability-section__thumb">
                      <CategoryVisual visual={visual} alt="" showIconBadge={false} />
                    </div>
                    <h2
                      id={`staff-category-${section.id}`}
                      className="staff-availability-section__title"
                    >
                      {section.name}
                    </h2>
                  </div>
                  <span className="staff-availability-section__count">
                    {section.items.filter((entry) => entry.is_available_today).length} /{" "}
                    {section.items.length} available
                  </span>
                </div>

                <div className="staff-availability-section__list">
                  {section.items.map((item) => (
                    <AvailabilityRow
                      key={item.id}
                      item={item}
                      currency={activeRestaurant?.currency || "INR"}
                      isSelected={selectedIdSet.has(item.id)}
                      isUpdating={isItemUpdating(item.id)}
                      onToggleSelect={handleToggleSelectItem}
                      onToggleAvailability={handleToggleSingleAvailability}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <AvailabilityCategoryModal
        key={selectedCategory?.id ?? "closed"}
        category={selectedCategory}
        categories={groupedSections}
        currency={activeRestaurant?.currency || "INR"}
        selectedIdSet={selectedIdSet}
        isBulkPending={bulkMutation.isPending}
        isItemUpdating={isItemUpdating}
        onToggleSelect={handleToggleSelectItem}
        onSelectCategoryItems={handleSelectCategoryItems}
        onToggleAvailability={handleToggleSingleAvailability}
        onBulkCategoryAvailability={(itemIds, isAvailableToday) =>
          bulkMutation.mutate({ itemIds, isAvailableToday })
        }
        onSelectCategory={(category) => setSelectedCategoryId(category.id)}
        onClose={() => setSelectedCategoryId(null)}
      />

      <BulkActionBar
        selectedCount={effectiveSelectedIds.length}
        isPending={bulkMutation.isPending}
        onMarkAvailable={() =>
          bulkMutation.mutate({ itemIds: effectiveSelectedIds, isAvailableToday: true })
        }
        onMarkUnavailable={() =>
          bulkMutation.mutate({ itemIds: effectiveSelectedIds, isAvailableToday: false })
        }
        onClearSelection={() => setSelectedIds([])}
      />
    </div>
  );
};

export default StaffAvailabilityPage;
