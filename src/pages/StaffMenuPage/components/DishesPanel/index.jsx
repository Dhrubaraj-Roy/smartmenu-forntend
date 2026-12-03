import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import Button from "@/components/Button";
import DietaryBadge from "@/components/DietaryBadge";
import { formatPrice } from "@/helpers/formatCurrency";
import DishForm from "../DishForm";
import "./styles.css";

const DishesPanel = ({
  categories,
  items,
  currency,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  isCreating,
  isUpdating,
  isDeleting,
}) => {
  const [categoryFilter, setCategoryFilter] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories]
  );

  const visibleItems = useMemo(() => {
    const filtered = categoryFilter
      ? items.filter((item) => String(item.category) === categoryFilter)
      : items;

    return [...filtered].sort((a, b) => {
      if (a.display_order !== b.display_order) {
        return a.display_order - b.display_order;
      }
      return a.name.localeCompare(b.name);
    });
  }, [categoryFilter, items]);

  const handleConfirmDelete = async (itemId) => {
    setDeleteError("");
    try {
      await onDeleteItem(itemId);
      setConfirmDeleteId(null);
    } catch (error) {
      setDeleteError(error?.message || "Could not delete dish.");
    }
  };

  return (
    <section className="sm-card dishes-panel no-print" aria-labelledby="dishes-heading">
      <div className="dishes-panel__head">
        <div>
          <h2 id="dishes-heading" className="dishes-panel__title">
            Dishes
          </h2>
          <p className="sm-card-subtitle">
            Create, edit, price, and organize every dish on this restaurant&apos;s menu.
          </p>
        </div>

        <div className="dishes-panel__toolbar">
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

          <Button
            disabled={categories.length === 0}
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
          {categoryFilter
            ? "No dishes in this category yet."
            : "No dishes added yet. Click Add dish to create your first item."}
        </p>
      ) : (
        <ul className="dishes-list">
          {visibleItems.map((item) => {
            const isEditing = editingItemId === item.id;
            const isConfirmingDelete = confirmDeleteId === item.id;

            return (
              <li key={item.id} className="dish-manage-card">
                {isEditing ? (
                  <DishForm
                    key={item.id}
                    categories={categories}
                    currency={currency}
                    initialItem={item}
                    isSubmitting={isUpdating}
                    onSubmit={async (payload) => {
                      await onUpdateItem(item.id, payload);
                      setEditingItemId(null);
                    }}
                    onCancel={() => setEditingItemId(null)}
                  />
                ) : (
                  <div className="dish-manage-card__row">
                    <div className="dish-manage-card__info">
                      <div className="dish-manage-card__title-line">
                        <h3 className="dish-manage-card__name">{item.name}</h3>
                        <span className="dish-manage-card__price">
                          {formatPrice(item.price, currency)}
                        </span>
                      </div>

                      <div className="dish-manage-card__badges">
                        <span className="sm-badge">
                          {categoryNameById.get(item.category) || "Category"}
                        </span>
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

                      {item.description && (
                        <p className="dish-manage-card__desc">{item.description}</p>
                      )}
                    </div>

                    <div className="dish-manage-card__actions">
                      {isConfirmingDelete ? (
                        <>
                          <Button
                            variant="danger"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(item.id)}
                          >
                            {isDeleting ? "Deleting…" : "Confirm delete"}
                          </Button>
                          <Button
                            variant="ghost"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="secondary"
                            aria-label={`Edit ${item.name}`}
                            onClick={() => {
                              setIsAddOpen(false);
                              setConfirmDeleteId(null);
                              setDeleteError("");
                              setEditingItemId(item.id);
                            }}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            aria-label={`Delete ${item.name}`}
                            onClick={() => {
                              setEditingItemId(null);
                              setConfirmDeleteId(item.id);
                            }}
                          >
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
          })}
        </ul>
      )}
    </section>
  );
};

export default DishesPanel;
