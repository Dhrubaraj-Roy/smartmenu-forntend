export const TABLE_ORDER_STATUS_META = {
  pending: { label: "Waiting for Kitchen", tone: "pending" },
  preparing: { label: "Preparing", tone: "preparing" },
  ready: { label: "Ready to Serve", tone: "ready" },
  served: { label: "Served", tone: "served" },
  rejected: { label: "Declined", tone: "rejected" },
};

export function getTableOrderStatusMeta(status) {
  return TABLE_ORDER_STATUS_META[status] || TABLE_ORDER_STATUS_META.pending;
}

export function formatOrderDishesSummary(order, maxItems = 2) {
  const items = order?.items || [];
  if (items.length === 0) {
    return "";
  }
  const head = items
    .slice(0, maxItems)
    .map((line) => `${line.quantity}× ${line.item_name}`)
    .join(", ");
  const extra = items.length - maxItems;
  return extra > 0 ? `${head} +${extra} more` : head;
}
