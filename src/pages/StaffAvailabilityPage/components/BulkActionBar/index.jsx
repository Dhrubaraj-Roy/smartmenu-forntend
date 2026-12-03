import Button from "@/components/Button";
import "./styles.css";

const BulkActionBar = ({
  selectedCount,
  isPending,
  onMarkAvailable,
  onMarkUnavailable,
  onClearSelection,
}) => {
  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="bulk-action-bar" role="region" aria-label="Bulk availability actions">
      <span className="bulk-action-bar__count">
        <strong>{selectedCount}</strong> {selectedCount === 1 ? "dish" : "dishes"} selected
      </span>

      <div className="bulk-action-bar__buttons">
        <Button variant="primary" disabled={isPending} onClick={onMarkAvailable}>
          Mark available
        </Button>
        <Button variant="secondary" disabled={isPending} onClick={onMarkUnavailable}>
          Mark unavailable
        </Button>
        <Button variant="ghost" disabled={isPending} onClick={onClearSelection}>
          Clear
        </Button>
      </div>
    </div>
  );
};

export default BulkActionBar;
