import "./styles.css";

const MenuSkeleton = () => {
  return (
    <div className="menu-skeleton" aria-busy="true" aria-label="Loading restaurant menu">
      <div className="menu-skeleton__card menu-skeleton__header" />
      <div className="menu-skeleton__card menu-skeleton__filters" />
      <div className="menu-skeleton__card menu-skeleton__item" />
      <div className="menu-skeleton__card menu-skeleton__item" />
      <div className="menu-skeleton__card menu-skeleton__item" />
    </div>
  );
};

export default MenuSkeleton;
