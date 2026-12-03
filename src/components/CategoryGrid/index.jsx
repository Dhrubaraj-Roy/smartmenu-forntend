import { useMemo, useState } from "react";

import CategoryBoxCard from "@/components/CategoryBoxCard";
import { groupCategoriesBySuperSection, summarizeCategory } from "@/helpers/categoryVisuals";
import "./styles.css";

const CategoryGrid = ({
  categories,
  currency,
  showAvailabilitySummary = false,
  alwaysShowAvailabilityBadge = false,
  ctaLabel = "View",
  onSelectCategory,
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState("all");

  const superSections = useMemo(() => groupCategoriesBySuperSection(categories), [categories]);
  const showSuperGrouping = superSections.length > 1 && categories.length >= 3;

  const activeGroupId =
    selectedGroupId === "all" || superSections.some((group) => group.id === selectedGroupId)
      ? selectedGroupId
      : "all";

  const visibleSections = useMemo(() => {
    if (!showSuperGrouping) {
      return [
        {
          id: "flat",
          title: "",
          subtitle: "",
          categories: superSections.flatMap((g) => g.categories),
        },
      ];
    }
    if (activeGroupId === "all") {
      return superSections;
    }
    return superSections.filter((group) => group.id === activeGroupId);
  }, [activeGroupId, showSuperGrouping, superSections]);

  return (
    <div className="category-grid-wrapper">
      {showSuperGrouping && (
        <div className="category-group-pills" role="group" aria-label="Menu category groups">
          <button
            type="button"
            className={`category-group-pill ${activeGroupId === "all" ? "category-group-pill--active" : ""}`.trim()}
            aria-pressed={activeGroupId === "all"}
            onClick={() => setSelectedGroupId("all")}
          >
            <span>All</span>
            <span className="category-group-pill__count">{categories.length}</span>
          </button>

          {superSections.map((group) => {
            const isSelected = activeGroupId === group.id;
            return (
              <button
                key={group.id}
                type="button"
                className={`category-group-pill ${isSelected ? "category-group-pill--active" : ""}`.trim()}
                aria-pressed={isSelected}
                onClick={() => setSelectedGroupId(group.id)}
              >
                <span>{group.title}</span>
                <span className="category-group-pill__count">{group.categories.length}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="category-sections">
        {visibleSections.map((section) => (
          <section key={section.id} className="category-super-section">
            {section.title && (
              <div className="category-super-section__header">
                <div>
                  <h3 className="category-super-section__title">{section.title}</h3>
                  {section.subtitle && (
                    <p className="category-super-section__subtitle">{section.subtitle}</p>
                  )}
                </div>
                <span className="sm-badge">{section.categories.length}</span>
              </div>
            )}

            <div className="category-box-grid">
              {section.categories.map((category) => {
                const { totalCount, availableCount } = summarizeCategory(category);
                let statusLabel = "";
                let statusTone = "neutral";
                let muted = false;

                if (alwaysShowAvailabilityBadge && totalCount > 0) {
                  statusLabel = `${availableCount}/${totalCount} available`;
                  statusTone = availableCount > 0 ? "success" : "muted";
                  muted = availableCount === 0;
                } else if (showAvailabilitySummary && totalCount > 0) {
                  if (availableCount === 0) {
                    statusLabel = "Unavailable today";
                    muted = true;
                  } else if (availableCount < totalCount) {
                    statusLabel = `${availableCount}/${totalCount} today`;
                    statusTone = "success";
                  }
                }

                return (
                  <CategoryBoxCard
                    key={category.id}
                    category={category}
                    visual={category.visual}
                    currency={currency}
                    statusLabel={statusLabel}
                    statusTone={statusTone}
                    muted={muted}
                    ctaLabel={ctaLabel}
                    onSelect={onSelectCategory}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default CategoryGrid;
