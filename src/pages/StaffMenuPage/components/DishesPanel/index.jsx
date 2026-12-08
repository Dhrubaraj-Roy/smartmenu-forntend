import { LayoutGrid, List, Pencil, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";

import Button from "@/components/Button";
import CategoryGrid from "@/components/CategoryGrid";
import CategoryModalShell from "@/components/CategoryModalShell";
import DietaryBadge from "@/components/DietaryBadge";
import PlanLimitNotice from "@/components/PlanLimitNotice";
import { formatPrice } from "@/helpers/formatCurrency";
import { getPlanLimitNotice } from "@/helpers/restaurant";
import DishForm from "../DishForm";
import "./styles.css";

const DishManageCard = ({
  item,
  categoryName,
  categories,
  currency,
  isEditing,
  isConfirmingDelete,
  isUpdating,
  isDeleting,
  onStartEdit,
  onCancelEdit,
  onUpdateItem,
  onStartDelete,
  onCancelDelete,
  onConfirmDelete,
}) => {
  return (
    <li className="dish-manage-card">
      {isEditing ? (
        <DishForm
          key={item.id}
          categories={categories}
          currency={currency}
          initialItem={item}
          isSubmitting={isUpdating}
          onSubmit={async (payload) => {
            await onUpdateItem(item.id, payload);
            onCancelEdit();
          }}
          onCancel={onCancelEdit}
        />
      ) : (
        <div className="dish-manage-card__row">
          <div className="dish-manage-card__info">
            <div className="dish-manage-card__title-line">
              <h3 className="dish-manage-card__name">{item.name}</h3>
              <span className="dish-manage-card__price">{formatPrice(item.price, currency)}</span>
            </div>

            <div className="dish-manage-card__badges">
              <span className="sm-badge">{categoryName}</span>
              <DietaryBadge type={item.dietary_type} />
              {item.is_special && (
                <span className="dish-manage-card__special">
                  <Sparkles size={12} aria-hidden="true" />
                  <span>Chef&apos;s Special</span>
                </span>
              )}
              <span
                className={`sm-badge ${item.is_available_today ? "sm-badge--success" : ""}`.trim()}
              >
                {item.is_available_today ? "Available today" : "Unavailable today"}
              </span>
              {!item.is_active && <span className="sm-badge">Archived</span>}
            </div>

            {item.description && <p className="dish-manage-card__desc">{item.description}</p>}
          </div>

          <div className="dish-manage-card__actions">
            {isConfirmingDelete ? (
              <>
                <Button
                  variant="danger"
                  disabled={isDeleting}
                  onClick={() => onConfirmDelete(item.id)}
                >
                  {isDeleting ? "Deleting…" : "Confirm delete"}
                </Button>
                <Button variant="ghost" disabled={isDeleting} onClick={onCancelDelete}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" aria-label={`Edit ${item.name}`} onClick={onStartEdit}>
                  <Pencil size={14} aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button variant="ghost" aria-label={`Delete ${item.name}`} onClick={onStartDelete}>
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Delete</span>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </li>
  );
};

const DishesPanel = ({
  restaurant = null,
  categories,
  items,
  dishLimit = null,
  planEnded = false,
  currency,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  isCreating,
  isUpdating,
  isDeleting,
}) => {
  const hasDishLimit = typeof dishLimit === "number" && dishLimit > 0;
  const isAtDishLimit = hasDishLimit && items.length >= dishLimit;
  const limitNotice = getPlanLimitNotice(restaurant, {
    categoryCount: categories.length,
    dishCount: items.length,
    context: "dishes",
    isEnded: planEnded ? true : undefined,
  });

  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [viewMode, setViewMode] = useState("boxes");
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isModalAddOpen, setIsModalAddOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [editingItemId, setEditingItemId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories]
  );

  const categoriesWithItems = useMemo(() => {
    const itemsByCategory = new Map();
    for (const item of items) {
      if (!itemsByCategory.has(item.category)) {
        itemsByCategory.set(item.category, []);
      }
      itemsByCategory.get(item.category).push(item);
    }

    return categories.map((category) => ({
      ...category,
      items: [...(itemsByCategory.get(category.id) || [])].sort((a, b) => {
        if (a.display_order !== b.display_order) {
          return a.display_order - b.display_order;
        }
        return a.name.localeCompare(b.name);
      }),
    }));
  }, [categories, items]);

  const selectedModalCategory = useMemo(
    () => categoriesWithItems.find((cat) => cat.id === selectedCategoryId) || null,
    [categoriesWithItems, selectedCategoryId]
  );

  const modalVisibleItems = useMemo(() => {
    if (!selectedModalCategory?.items) {
      return [];
    }
    const query = modalSearch.trim().toLowerCase();
    if (!query) {
      return selectedModalCategory.items;
    }
    return selectedModalCategory.items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
    );
  }, [modalSearch, selectedModalCategory]);

  const visibleItems = useMemo(() => {
    const query = searchInput.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (categoryFilter && String(item.category) !== categoryFilter) {
        return false;
      }
      if (
        query &&
        !item.name.toLowerCase().includes(query) &&
        !(item.description && item.description.toLowerCase().includes(query))
      ) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (a.display_order !== b.display_order) {
        return a.display_order - b.display_order;
      }
      return a.name.localeCompare(b.name);
    });
  }, [categoryFilter, items, searchInput]);

  const handleConfirmDelete = async (itemId) => {
    setDeleteError("");
    try {
      await onDeleteItem(itemId);
      setConfirmDeleteId(null);
    } catch (error) {
      setDeleteError(error?.message || "Could not delete dish.");
    }
  };

  const openCategoryModal = (category) => {
    setIsAddOpen(false);
    setSelectedCategoryId(category.id);
    setModalSearch("");
    setIsModalAddOpen(false);
    setEditingItemId(null);
    setConfirmDeleteId(null);
    setDeleteError("");
  };

  const closeCategoryModal = () => {
    setSelectedCategoryId(null);
    setModalSearch("");
    setIsModalAddOpen(false);
    setEditingItemId(null);
    setConfirmDeleteId(null);
  };

  const hasListFilters = Boolean(categoryFilter || searchInput.trim());
  const showCategoryBoxes =
    categories.length > 0 && items.length > 0 && !hasListFilters && viewMode === "boxes";

  const renderDishCard = (item) => (
    <DishManageCard
      key={item.id}
      item={item}
      categoryName={categoryNameById.get(item.category) || "Category"}
      categories={categories}
      currency={currency}
      isEditing={editingItemId === item.id}
      isConfirmingDelete={confirmDeleteId === item.id}
      isUpdating={isUpdating}
      isDeleting={isDeleting}
      onStartEdit={() => {
        setIsAddOpen(false);
        setIsModalAddOpen(false);
        setConfirmDeleteId(null);
        setDeleteError("");
        setEditingItemId(item.id);
      }}
      onCancelEdit={() => setEditingItemId(null)}
      onUpdateItem={onUpdateItem}
      onStartDelete={() => {
        setEditingItemId(null);
        setConfirmDeleteId(item.id);
      }}
      onCancelDelete={() => setConfirmDeleteId(null)}
      onConfirmDelete={handleConfirmDelete}
    />
  );

  return (
    <section className="sm-card dishes-panel no-print" aria-labelledby="dishes-heading">
      <div className="dishes-panel__head">
        <div className="dishes-panel__head-copy">
          <div className="dishes-panel__title-row">
            <h2 id="dishes-heading" className="dishes-panel__title">
              Dishes
            </h2>
            <span className={`sm-badge ${isAtDishLimit ? "sm-limit-badge" : ""}`.trim()}>
              {hasDishLimit ? `${items.length} / ${dishLimit} used` : `${items.length} total`}
            </span>
          </div>
          <p className="sm-card-subtitle">
            Browse by category box or search to add, edit, price, and organize dishes.
          </p>
        </div>

        <div className="dishes-panel__toolbar">
          <div className="dishes-panel__search-box">
            <Search size={15} className="dishes-panel__search-icon" aria-hidden="true" />
            <input
              type="search"
              className="dishes-panel__search-input"
              placeholder="Search dishes…"
              aria-label="Search dishes"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="dishes-panel__search-clear"
                onClick={() => setSearchInput("")}
                aria-label="Clear dish search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            className="dishes-panel__select"
            aria-label="Filter dishes by category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="">All categories ({items.length})</option>
            {categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </select>

          {categories.length > 0 && items.length > 0 && !hasListFilters && (
            <div className="dishes-panel__view-tabs" role="tablist" aria-label="Dishes view mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "boxes"}
                className={`dishes-panel__view-tab ${viewMode === "boxes" ? "dishes-panel__view-tab--active" : ""}`.trim()}
                onClick={() => setViewMode("boxes")}
              >
                <LayoutGrid size={14} aria-hidden="true" />
                <span>Boxes</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "list"}
                className={`dishes-panel__view-tab ${viewMode === "list" ? "dishes-panel__view-tab--active" : ""}`.trim()}
                onClick={() => setViewMode("list")}
              >
                <List size={14} aria-hidden="true" />
                <span>List</span>
              </button>
            </div>
          )}

          <Button
            disabled={categories.length === 0 || isAtDishLimit}
            onClick={() => {
              setEditingItemId(null);
              setIsAddOpen((prev) => !prev);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            <span>{isAddOpen ? "Close form" : "Add dish"}</span>
          </Button>
        </div>
      </div>

      {(isAtDishLimit || limitNotice) && (
        <PlanLimitNotice
          notice={limitNotice}
          fallbackMessage={`Free plan limit reached (${dishLimit} of ${dishLimit} dishes). Subscribe to a Pro Plan to add more available dishes.`}
        />
      )}

      {categories.length === 0 && (
        <p className="dishes-panel__empty">Create a category first before adding dishes.</p>
      )}

      {isAddOpen && categories.length > 0 && (
        <DishForm
          key={`new-${categoryFilter || "default"}`}
          categories={categories}
          currency={currency}
          defaultCategoryId={categoryFilter || String(categories[0]?.id ?? "")}
          isSubmitting={isCreating}
          onSubmit={async (payload) => {
            await onCreateItem(payload);
            setIsAddOpen(false);
          }}
          onCancel={() => setIsAddOpen(false)}
        />
      )}

      {deleteError && (
        <div className="sm-alert-error" role="alert">
          {deleteError}
        </div>
      )}

      {categories.length > 0 && visibleItems.length === 0 ? (
        <p className="dishes-panel__empty">
          {hasListFilters
            ? "No dishes match your search or category filter."
            : "No dishes added yet. Click Add dish to create your first item."}
        </p>
      ) : showCategoryBoxes ? (
        <CategoryGrid
          categories={categoriesWithItems}
          currency={currency}
          alwaysShowAvailabilityBadge
          ctaLabel="Manage"
          onSelectCategory={openCategoryModal}
        />
      ) : (
        <ul className="dishes-list">{visibleItems.map(renderDishCard)}</ul>
      )}

      <CategoryModalShell
        key={selectedModalCategory?.id ?? "closed"}
        category={selectedModalCategory}
        categories={categoriesWithItems}
        badgeLabel={
          selectedModalCategory
            ? `${selectedModalCategory.items.length} ${
                selectedModalCategory.items.length === 1 ? "dish" : "dishes"
              }`
            : ""
        }
        onSelectCategory={openCategoryModal}
        onClose={closeCategoryModal}
        toolbar={
          selectedModalCategory ? (
            <div className="dishes-modal-toolbar">
              <div className="dishes-modal-toolbar__top">
                {selectedModalCategory.items.length >= 7 ? (
                  <div className="dishes-panel__search-box dishes-modal-toolbar__search">
                    <Search size={15} className="dishes-panel__search-icon" aria-hidden="true" />
                    <input
                      type="search"
                      className="dishes-panel__search-input"
                      placeholder={`Filter inside ${selectedModalCategory.name}…`}
                      aria-label={`Filter dishes inside ${selectedModalCategory.name}`}
                      value={modalSearch}
                      onChange={(event) => setModalSearch(event.target.value)}
                    />
                    {modalSearch && (
                      <button
                        type="button"
                        className="dishes-panel__search-clear"
                        onClick={() => setModalSearch("")}
                        aria-label="Clear category search"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="dishes-modal-toolbar__hint">
                    Edit, price, or remove dishes in {selectedModalCategory.name}
                  </span>
                )}

                <Button
                  disabled={isAtDishLimit}
                  onClick={() => {
                    setEditingItemId(null);
                    setIsModalAddOpen((prev) => !prev);
                  }}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>{isModalAddOpen ? "Close form" : "Add dish here"}</span>
                </Button>
              </div>

              {isModalAddOpen && (
                <div className="dishes-modal-toolbar__form">
                  <DishForm
                    key={`modal-new-${selectedModalCategory.id}`}
                    categories={categories}
                    currency={currency}
                    defaultCategoryId={String(selectedModalCategory.id)}
                    isSubmitting={isCreating}
                    onSubmit={async (payload) => {
                      await onCreateItem(payload);
                      setIsModalAddOpen(false);
                    }}
                    onCancel={() => setIsModalAddOpen(false)}
                  />
                </div>
              )}

              {deleteError && (
                <div className="sm-alert-error" role="alert">
                  {deleteError}
                </div>
              )}
            </div>
          ) : null
        }
      >
        {selectedModalCategory && modalVisibleItems.length === 0 ? (
          <p className="dishes-panel__empty">
            {modalSearch.trim()
              ? `No dishes match "${modalSearch.trim()}" in ${selectedModalCategory.name}.`
              : `No dishes in ${selectedModalCategory.name} yet. Click "Add dish here" above to add one.`}
          </p>
        ) : (
          <ul className="dishes-list">{modalVisibleItems.map(renderDishCard)}</ul>
        )}
      </CategoryModalShell>
    </section>
  );
};

export default DishesPanel;
