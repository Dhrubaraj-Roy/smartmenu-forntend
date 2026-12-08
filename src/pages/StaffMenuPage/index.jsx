import { useMemo } from "react";
import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/Button";
import RestaurantSelector from "@/components/RestaurantSelector";
import {
  getCategoryLimit,
  getDishLimit,
  getVisibleCategoryIdsOnFreePlan,
  hasPlanEnded,
} from "@/helpers/restaurant";
import useActiveStaffRestaurant from "@/hooks/useActiveStaffRestaurant";
import {
  buildLiveSyncQueryOptions,
  createStaffCategory,
  createStaffItem,
  deleteStaffCategory,
  deleteStaffItem,
  fetchStaffCategories,
  fetchStaffItems,
  menuQueryKeys,
  STAFF_MENU_POLL_INTERVAL_MS,
  updateStaffCategory,
  updateStaffItem,
} from "@/services/menu";
import CategoriesPanel from "./components/CategoriesPanel";
import DishesPanel from "./components/DishesPanel";
import TableQrCard from "./components/TableQrCard";
import "./styles.css";

const StaffMenuPage = () => {
  const queryClient = useQueryClient();
  const isMutating = useIsMutating() > 0;
  const { restaurants, activeRestaurant, activeRestaurantId, selectRestaurant, restaurantsQuery } =
    useActiveStaffRestaurant();

  const categoriesQuery = useQuery({
    queryKey: menuQueryKeys.staffCategories(activeRestaurantId),
    queryFn: ({ signal }) => fetchStaffCategories(activeRestaurantId, { signal }),
    enabled: activeRestaurantId !== null,
    ...buildLiveSyncQueryOptions(STAFF_MENU_POLL_INTERVAL_MS, { paused: isMutating }),
  });

  const itemsQuery = useQuery({
    queryKey: menuQueryKeys.staffItems(activeRestaurantId, { restaurant: activeRestaurantId }),
    queryFn: ({ signal }) => fetchStaffItems({ restaurant: activeRestaurantId }, { signal }),
    enabled: activeRestaurantId !== null,
    ...buildLiveSyncQueryOptions(STAFF_MENU_POLL_INTERVAL_MS, { paused: isMutating }),
  });

  const categories = useMemo(() => {
    const raw = categoriesQuery.data ?? [];
    return [...raw].sort((a, b) => {
      if (a.display_order !== b.display_order) {
        return a.display_order - b.display_order;
      }
      return a.name.localeCompare(b.name);
    });
  }, [categoriesQuery.data]);

  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data]);

  const itemCountByCategory = useMemo(() => {
    const counts = new Map();
    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) || 0) + 1);
    }
    return counts;
  }, [items]);

  const invalidateMenuCaches = () => {
    if (activeRestaurantId !== null) {
      queryClient.invalidateQueries({
        queryKey: menuQueryKeys.staffCategories(activeRestaurantId),
      });
      queryClient.invalidateQueries({ queryKey: menuQueryKeys.staffItemsRoot(activeRestaurantId) });
    }
    if (activeRestaurant?.slug) {
      queryClient.invalidateQueries({ queryKey: ["public-menu", activeRestaurant.slug] });
    }
  };

  const createCategoryMutation = useMutation({
    mutationFn: (payload) => createStaffCategory({ ...payload, restaurant: activeRestaurantId }),
    onSuccess: invalidateMenuCaches,
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ categoryId, payload }) => updateStaffCategory(categoryId, payload),
    onSuccess: invalidateMenuCaches,
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (categoryId) => deleteStaffCategory(categoryId),
    onSuccess: invalidateMenuCaches,
  });

  const createItemMutation = useMutation({
    mutationFn: (payload) => createStaffItem({ ...payload, restaurant: activeRestaurantId }),
    onSuccess: invalidateMenuCaches,
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, payload }) => updateStaffItem(itemId, payload),
    onSuccess: invalidateMenuCaches,
  });

  const deleteItemMutation = useMutation({
    mutationFn: (itemId) => deleteStaffItem(itemId),
    onSuccess: invalidateMenuCaches,
  });

  const handleSelectRestaurant = (nextId) => {
    selectRestaurant(nextId);
  };

  if (restaurantsQuery.isLoading) {
    return (
      <section className="sm-card staff-menu-state" role="status" aria-label="Loading menu manager">
        <p className="sm-card-subtitle">Loading your restaurant menu workspace…</p>
      </section>
    );
  }

  if (restaurantsQuery.isError) {
    return (
      <section className="sm-card staff-menu-state" aria-live="polite">
        <span className="sm-badge">Unable to load</span>
        <h1 className="sm-card-title staff-menu-state__title">Could not load restaurants</h1>
        <p className="sm-card-subtitle">
          {restaurantsQuery.error?.message || "Please check your connection and try again."}
        </p>
        <div className="staff-menu-state__actions">
          <Button onClick={() => restaurantsQuery.refetch()}>Try again</Button>
        </div>
      </section>
    );
  }

  if (restaurants.length === 0) {
    return (
      <section className="sm-card staff-menu-state">
        <span className="sm-badge">No Assignment</span>
        <h1 className="sm-card-title staff-menu-state__title">No restaurants assigned yet</h1>
        <p className="sm-card-subtitle">
          Ask an administrator to assign your staff account to a restaurant so you can manage
          categories, dishes, and QR codes.
        </p>
      </section>
    );
  }

  const isPlanEnded = hasPlanEnded(activeRestaurant, {
    categoryCount: categories.length,
    dishCount: items.length,
  });
  const visibleCategoryIds = getVisibleCategoryIdsOnFreePlan(items, categories, activeRestaurant);

  return (
    <div className="staff-menu-page">
      <header className="sm-card staff-menu-header no-print">
        <RestaurantSelector
          restaurants={restaurants}
          activeRestaurant={activeRestaurant}
          onSelectRestaurant={handleSelectRestaurant}
          selectId="staff-menu-restaurant-select"
          actions={
            <Link
              to={`/menu/${activeRestaurant.slug}`}
              className="staff-menu-header__preview-link"
              target="_blank"
              rel="noreferrer"
            >
              <span>View public menu</span>
              <ExternalLink size={14} aria-hidden="true" />
            </Link>
          }
        />

        <div className="staff-menu-header__top">
          <div>
            <h1 className="sm-card-title">Categories, Dishes &amp; Table QR</h1>
            <p className="sm-card-subtitle">
              Build your menu sections, update dish pricing and dietary tags, and print table QR
              cards or add ₹50 NFC tags.
            </p>
          </div>
        </div>
      </header>

      <div className="staff-menu-grid">
        <CategoriesPanel
          key={`categories-${activeRestaurantId}`}
          restaurant={activeRestaurant}
          categories={categories}
          categoryLimit={getCategoryLimit(activeRestaurant)}
          visibleCategoryIds={visibleCategoryIds}
          planEnded={isPlanEnded}
          itemCountByCategory={itemCountByCategory}
          onCreateCategory={(payload) => createCategoryMutation.mutateAsync(payload)}
          onUpdateCategory={(categoryId, payload) =>
            updateCategoryMutation.mutateAsync({ categoryId, payload })
          }
          onDeleteCategory={(categoryId) => deleteCategoryMutation.mutateAsync(categoryId)}
          isCreating={createCategoryMutation.isPending}
          isUpdating={updateCategoryMutation.isPending}
          isDeleting={deleteCategoryMutation.isPending}
        />

        <TableQrCard key={`qr-${activeRestaurantId}`} restaurant={activeRestaurant} />
      </div>

      <DishesPanel
        key={`dishes-${activeRestaurantId}`}
        restaurant={activeRestaurant}
        categories={categories}
        items={items}
        dishLimit={getDishLimit(activeRestaurant)}
        planEnded={isPlanEnded}
        currency={activeRestaurant.currency || "INR"}
        onCreateItem={(payload) => createItemMutation.mutateAsync(payload)}
        onUpdateItem={(itemId, payload) => updateItemMutation.mutateAsync({ itemId, payload })}
        onDeleteItem={(itemId) => deleteItemMutation.mutateAsync(itemId)}
        isCreating={createItemMutation.isPending}
        isUpdating={updateItemMutation.isPending}
        isDeleting={deleteItemMutation.isPending}
      />
    </div>
  );
};

export default StaffMenuPage;
