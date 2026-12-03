import "./styles.css";

const BoardSkeleton = () => {
  return (
    <div className="board-skeleton" role="status" aria-label="Loading availability board">
      <div className="board-skeleton__card board-skeleton__header" />
      <div className="board-skeleton__card board-skeleton__filters" />
      <div className="board-skeleton__list">
        <div className="board-skeleton__card board-skeleton__row" />
        <div className="board-skeleton__card board-skeleton__row" />
        <div className="board-skeleton__card board-skeleton__row" />
        <div className="board-skeleton__card board-skeleton__row" />
      </div>
    </div>
  );
};

export default BoardSkeleton;
