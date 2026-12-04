import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import Button from "@/components/Button";
import CategoryVisual from "@/components/CategoryVisual";
import Input from "@/components/Input";
import { getCategoryVisual } from "@/helpers/categoryVisuals";
import "./styles.css";

const CategoriesPanel = ({
  categories,
  categoryLimit = null,
  itemCountByCategory,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  isCreating,
  isUpdating,
  isDeleting,
}) => {
  const location = useLocation();
  const hasCategoryLimit = typeof categoryLimit === "number" && categoryLimit > 0;
  const isAtCategoryLimit = hasCategoryLimit && categories.length >= categoryLimit;

  const [newName, setNewName] = useState("");
  const [newOrder, setNewOrder] = useState("0");
  const [createErrors, setCreateErrors] = useState({});

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editOrder, setEditOrder] = useState("0");
  const [editErrors, setEditErrors] = useState({});

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const handleCreateSubmit = async (event) => {
    event.preventDefault();
    if (isAtCategoryLimit) {
      setCreateErrors({
        form: `Free plan allows up to ${categoryLimit} categories. Upgrade your plan for unlimited categories.`,
      });
      return;
    }

    const trimmedName = newName.trim();
    if (!trimmedName) {
      setCreateErrors({ name: "Category name is required." });
      return;
    }

    setCreateErrors({});
    try {
      await onCreateCategory({
        name: trimmedName,
        display_order: Number(newOrder) || 0,
      });
      setNewName("");
      setNewOrder("0");
    } catch (error) {
      setCreateErrors({
        ...(error?.fieldErrors || {}),
        form: error?.fieldErrors?.name ? "" : error?.message || "Could not create category.",
      });
    }
  };

  const startEditing = (category) => {
    setConfirmDeleteId(null);
    setDeleteError("");
    setEditingId(category.id);
    setEditName(category.name);
    setEditOrder(String(category.display_order ?? 0));
    setEditErrors({});
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setEditErrors({ name: "Category name is required." });
      return;
    }

    setEditErrors({});
    try {
      await onUpdateCategory(editingId, {
        name: trimmedName,
        display_order: Number(editOrder) || 0,
      });
      setEditingId(null);
    } catch (error) {
      setEditErrors({
        ...(error?.fieldErrors || {}),
        form: error?.fieldErrors?.name ? "" : error?.message || "Could not update category.",
      });
    }
  };

  const handleConfirmDelete = async (categoryId) => {
    setDeleteError("");
    try {
      await onDeleteCategory(categoryId);
      setConfirmDeleteId(null);
    } catch (error) {
      setDeleteError(error?.message || "Could not delete category.");
    }
  };

  return (
    <section className="sm-card categories-panel no-print" aria-labelledby="categories-heading">
      <div className="categories-panel__head">
        <div>
          <h2 id="categories-heading" className="categories-panel__title">
            Categories
          </h2>
          <p className="sm-card-subtitle">
            Organize your menu sections and display order. Deleting a category removes its dishes.
          </p>
        </div>
        <span
          className={`sm-badge ${isAtCategoryLimit ? "categories-panel__limit-badge" : ""}`.trim()}
        >
          {hasCategoryLimit
            ? `${categories.length} / ${categoryLimit} used`
            : `${categories.length} total`}
        </span>
      </div>

      <form className="categories-panel__create-form" onSubmit={handleCreateSubmit} noValidate>
        <div className="categories-panel__create-fields">
          <Input
            id="new-category-name"
            label="New category name"
            placeholder="e.g. Starters"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            disabled={isCreating || isAtCategoryLimit}
            error={createErrors.name}
          />
          <Input
            id="new-category-order"
            label="Display order"
            type="number"
            min="0"
            value={newOrder}
            onChange={(event) => setNewOrder(event.target.value)}
            disabled={isCreating || isAtCategoryLimit}
            error={createErrors.display_order}
          />
        </div>
        {isAtCategoryLimit && (
          <div className="categories-panel__limit-notice" role="status">
            <span>
              Free plan limit reached ({categoryLimit} of {categoryLimit} categories).
            </span>{" "}
            <Link
              to="/subscription"
              state={{ from: `${location.pathname}${location.search}` }}
              className="sm-text-link"
            >
              Upgrade for unlimited categories
            </Link>
          </div>
        )}
        {createErrors.form && (
          <div className="sm-alert-error" role="alert">
            {createErrors.form}
          </div>
        )}
        <div>
          <Button type="submit" disabled={isCreating || isAtCategoryLimit}>
            <Plus size={16} aria-hidden="true" />
            <span>{isCreating ? "Adding…" : "Add category"}</span>
          </Button>
        </div>
      </form>

      {deleteError && (
        <div className="sm-alert-error" role="alert">
          {deleteError}
        </div>
      )}

      {categories.length === 0 ? (
        <p className="categories-panel__empty">
          No categories yet. Add your first category above (such as Starters or Mains).
        </p>
      ) : (
        <ul className="categories-list">
          {categories.map((category) => {
            const isEditing = editingId === category.id;
            const isConfirmingDelete = confirmDeleteId === category.id;
            const dishCount = itemCountByCategory.get(category.id) || 0;

            return (
              <li key={category.id} className="category-item">
                {isEditing ? (
                  <form className="category-item__edit-form" onSubmit={handleEditSubmit} noValidate>
                    <div className="categories-panel__create-fields">
                      <Input
                        id={`edit-category-name-${category.id}`}
                        label="Category name"
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        error={editErrors.name}
                      />
                      <Input
                        id={`edit-category-order-${category.id}`}
                        label="Display order"
                        type="number"
                        min="0"
                        value={editOrder}
                        onChange={(event) => setEditOrder(event.target.value)}
                        error={editErrors.display_order}
                      />
                    </div>
                    {editErrors.form && (
                      <div className="sm-alert-error" role="alert">
                        {editErrors.form}
                      </div>
                    )}
                    <div className="category-item__actions">
                      <Button type="submit" disabled={isUpdating}>
                        {isUpdating ? "Saving…" : "Save category"}
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={isUpdating}
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="category-item__row">
                    <div className="category-item__identity">
                      <div className="category-item__thumb">
                        <CategoryVisual
                          visual={getCategoryVisual(category.name)}
                          alt=""
                          showIconBadge={false}
                        />
                      </div>
                      <div className="category-item__title-line">
                        <span className="category-item__name">{category.name}</span>
                        <span className="sm-badge">Order {category.display_order}</span>
                        <span className="sm-badge">
                          {dishCount} {dishCount === 1 ? "dish" : "dishes"}
                        </span>
                        <span
                          className={`sm-badge ${category.is_active ? "sm-badge--success" : ""}`.trim()}
                        >
                          {category.is_active ? "Active" : "No active dishes"}
                        </span>
                      </div>
                    </div>

                    <div className="category-item__actions">
                      {isConfirmingDelete ? (
                        <>
                          <Button
                            variant="danger"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(category.id)}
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
                            aria-label={`Edit ${category.name}`}
                            onClick={() => startEditing(category)}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            aria-label={`Delete ${category.name}`}
                            onClick={() => {
                              setEditingId(null);
                              setConfirmDeleteId(category.id);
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

export default CategoriesPanel;
