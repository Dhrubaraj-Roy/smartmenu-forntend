import "./styles.css";

const MenuSkeleton = () => {
  return (
    <div className="menu-skeleton" aria-busy="true" aria-label="Loading restaurant menu">
      <div className="menu-skeleton__card menu-skeleton__header" />
      <div className="menu-skeleton__card menu-skeleton__filters" />
      <div className="menu-skeleton__grid">
        <div className="menu-skeleton__card menu-skeleton__box" />
        <div className="menu-skeleton__card menu-skeleton__box" />
        <div className="menu-skeleton__card menu-skeleton__box" />
        <div className="menu-skeleton__card menu-skeleton__box" />
        <div className="menu-skeleton__card menu-skeleton__box" />
        <div className="menu-skeleton__card menu-skeleton__box" />
      </div>
    </div>
  );
};

export default MenuSkeleton;
