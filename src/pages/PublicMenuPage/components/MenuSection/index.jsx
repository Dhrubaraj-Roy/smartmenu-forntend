import DishCard from "@/pages/PublicMenuPage/components/DishCard";
import "./styles.css";

const MenuSection = ({ idPrefix, title, subtitle, categories, currency, emptyNotice }) => {
  const totalItems = categories.reduce((sum, category) => sum + category.items.length, 0);

  const handleJumpToCategory = (anchorId) => {
    const target = document.getElementById(anchorId);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="menu-section" aria-labelledby={`${idPrefix}-heading`}>
      <div className="menu-section__header">
        <div>
          <h2 id={`${idPrefix}-heading`} className="menu-section__title">
            {title}
          </h2>
          {subtitle && <p className="menu-section__subtitle">{subtitle}</p>}
        </div>
        <span className="sm-badge">{totalItems}</span>
      </div>

      {categories.length === 0 ? (
        emptyNotice ? (
          <div className="menu-section__empty">{emptyNotice}</div>
        ) : null
      ) : (
        <>
          {categories.length > 1 && (
            <div className="menu-section__jumps" aria-label={`${title} categories`}>
              {categories.map((category) => {
                const anchorId = `${idPrefix}-cat-${category.id}`;
                return (
                  <button
                    key={category.id}
                    type="button"
                    className="menu-section__jump-pill"
                    onClick={() => handleJumpToCategory(anchorId)}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="menu-section__categories">
            {categories.map((category) => {
              const anchorId = `${idPrefix}-cat-${category.id}`;
              return (
                <div key={category.id} id={anchorId} className="menu-category">
                  <div className="menu-category__header">
                    <h3 className="menu-category__title">{category.name}</h3>
                    <span className="menu-category__count">{category.items.length}</span>
                  </div>
                  <div className="menu-category__items">
                    {category.items.map((item) => (
                      <DishCard key={item.id} item={item} currency={currency} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};

export default MenuSection;
