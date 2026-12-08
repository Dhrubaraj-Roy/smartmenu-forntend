import { CheckCheck, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import Button from "@/components/Button";
import CategoryModalShell from "@/components/CategoryModalShell";
import AvailabilityRow from "../AvailabilityRow";
import "./styles.css";

const AvailabilityCategoryModal = ({
  category,
  categories,
  currency,
  selectedIdSet,
  visibleItemIdSet = null,
  isBulkPending,
  isItemUpdating,
  onToggleSelect,
  onSelectCategoryItems,
  onToggleAvailability,
  onBulkCategoryAvailability,
  onSelectCategory,
  onClose,
}) => {
  const [localSearch, setLocalSearch] = useState("");

  const filteredItems = useMemo(() => {
    if (!category?.items) {
      return [];
    }
    const query = localSearch.trim().toLowerCase();
    if (!query) {
      return category.items;
    }
    return category.items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
    );
  }, [category, localSearch]);

  if (!category) {
    return null;
  }

  const allItems = category.items || [];
  const availableCount = allItems.filter((item) => item.is_available_today).length;
  const unavailableCount = allItems.length - availableCount;
  const categoryItemIds = allItems.map((item) => item.id);
  const selectedInCategoryIds = categoryItemIds.filter((id) => selectedIdSet.has(id));
  const allInCategorySelected =
    categoryItemIds.length > 0 && selectedInCategoryIds.length === categoryItemIds.length;
  const showLocalSearch = allItems.length >= 7;

  return (
    <CategoryModalShell
      category={category}
      categories={categories}
      badgeLabel={`${availableCount} of ${allItems.length} available today`}
      onSelectCategory={onSelectCategory}
      onClose={onClose}
      toolbar={
        <div className="availability-modal-toolbar">
          <div className="availability-modal-toolbar__actions">
            <Button
              variant="outline"
              disabled={isBulkPending || allItems.length === 0}
              onClick={() => onSelectCategoryItems(categoryItemIds, !allInCategorySelected)}
            >
              <CheckCheck size={14} aria-hidden="true" />
              <span>{allInCategorySelected ? "Deselect category" : "Select all"}</span>
            </Button>

            {selectedInCategoryIds.length > 0 ? (
              <>
                <Button
                  variant="primary"
                  disabled={isBulkPending}
                  onClick={() => onBulkCategoryAvailability(selectedInCategoryIds, true)}
                >
                  Mark {selectedInCategoryIds.length} available
                </Button>
                <Button
                  variant="secondary"
                  disabled={isBulkPending}
                  onClick={() => onBulkCategoryAvailability(selectedInCategoryIds, false)}
                >
                  Mark {selectedInCategoryIds.length} unavailable
                </Button>
              </>
            ) : (
              <>
                {unavailableCount > 0 && (
                  <Button
                    variant="secondary"
                    disabled={isBulkPending}
                    onClick={() => onBulkCategoryAvailability(categoryItemIds, true)}
                  >
                    Mark all available
                  </Button>
                )}

                {availableCount > 0 && (
                  <Button
                    variant="ghost"
                    disabled={isBulkPending}
                    onClick={() => onBulkCategoryAvailability(categoryItemIds, false)}
                  >
                    Mark all unavailable
                  </Button>
                )}
              </>
            )}
          </div>

          {showLocalSearch && (
            <div className="availability-modal-toolbar__search">
              <Search
                size={15}
                className="availability-modal-toolbar__search-icon"
                aria-hidden="true"
              />
              <input
                type="search"
                className="availability-modal-toolbar__search-input"
                placeholder={`Filter inside ${category.name}…`}
                aria-label={`Filter dishes inside ${category.name}`}
                value={localSearch}
                onChange={(event) => setLocalSearch(event.target.value)}
              />
              {localSearch && (
                <button
                  type="button"
                  className="availability-modal-toolbar__search-clear"
                  onClick={() => setLocalSearch("")}
                  aria-label="Clear category search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      }
    >
      {filteredItems.length === 0 ? (
        <div className="availability-modal__empty">
          No dishes match &ldquo;{localSearch.trim()}&rdquo; in {category.name}.
        </div>
      ) : (
        <div className="availability-modal__list">
          {filteredItems.map((item) => (
            <AvailabilityRow
              key={item.id}
              item={item}
              currency={currency}
              isSelected={selectedIdSet.has(item.id)}
              isUpdating={isItemUpdating(item.id)}
              isHiddenOnFreePlan={visibleItemIdSet !== null && !visibleItemIdSet.has(item.id)}
              onToggleSelect={onToggleSelect}
              onToggleAvailability={onToggleAvailability}
            />
          ))}
        </div>
      )}
    </CategoryModalShell>
  );
};

export default AvailabilityCategoryModal;
