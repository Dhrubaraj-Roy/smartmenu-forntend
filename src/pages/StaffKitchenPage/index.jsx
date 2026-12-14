import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, ChefHat, Clock, Receipt, Volume2, VolumeX, XCircle } from "lucide-react";
import { useMemo, useState } from "react";

import Button from "@/components/Button";
import DietaryBadge from "@/components/DietaryBadge";
import FlashAlert from "@/components/FlashAlert";
import RestaurantSelector from "@/components/RestaurantSelector";
import TableOrderingToggle from "@/components/TableOrderingToggle";
import { formatPrice } from "@/helpers/formatCurrency";
import {
  isKitchenSoundEnabled,
  playKitchenBell,
  setKitchenSoundEnabled,
  unlockKitchenAudio,
} from "@/helpers/kitchenSound";
import useActiveStaffRestaurant from "@/hooks/useActiveStaffRestaurant";
import {
  buildLiveSyncQueryOptions,
  fetchStaffBills,
  fetchStaffOrders,
  fetchStaffOrderSummary,
  KITCHEN_ORDERS_POLL_INTERVAL_MS,
  markStaffBillPaid,
  menuQueryKeys,
  updateStaffOrderStatus,
  useStaffRealtimeSync,
} from "@/services/menu";
import "./styles.css";

const HISTORY_ORDER_FILTERS = new Set(["served", "rejected"]);
const KITCHEN_PAGE_SIZE = 20;

function normalizeListOrPaged(data) {
  if (Array.isArray(data)) {
    return { items: data, count: data.length, next: null, previous: null };
  }
  return {
    items: data?.results ?? [],
    count: data?.count ?? 0,
    next: data?.next ?? null,
    previous: data?.previous ?? null,
  };
}

function formatRelativeTime(isoString) {
  if (!isoString) {
    return "";
  }
  const timestamp = new Date(isoString).getTime();
  if (Number.isNaN(timestamp)) {
    return "";
  }
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) {
    return "Just now";
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  return `${diffHours}h ago`;
}

const ORDER_STATUS_LABELS = {
  pending: "New",
  preparing: "Preparing",
  ready: "Ready",
  served: "Served",
  rejected: "Declined",
};

const ORDER_FILTER_TABS = [
  { key: "active", label: "Active Queue" },
  { key: "pending", label: "New" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "served", label: "Served" },
  { key: "rejected", label: "Declined" },
];

const StaffKitchenPage = () => {
  const queryClient = useQueryClient();
  const isMutating = useIsMutating() > 0;
  const { restaurants, activeRestaurant, activeRestaurantId, selectRestaurant, restaurantsQuery } =
    useActiveStaffRestaurant();

  const [mainTab, setMainTab] = useState("orders");
  const [orderStatusFilter, setOrderStatusFilter] = useState("active");
  const [ordersPage, setOrdersPage] = useState(1);
  const [billStatusFilter, setBillStatusFilter] = useState("open");
  const [billsPage, setBillsPage] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(isKitchenSoundEnabled);
  const [actionError, setActionError] = useState("");
  const [actionErrorKey, setActionErrorKey] = useState(0);

  const isOrderHistoryTab = HISTORY_ORDER_FILTERS.has(orderStatusFilter);
  const isBillHistoryTab = billStatusFilter === "paid";

  const { isConnected: isRealtimeConnected } = useStaffRealtimeSync({
    restaurantId: activeRestaurantId,
    enabled: activeRestaurantId !== null,
  });

  const summaryQuery = useQuery({
    queryKey: menuQueryKeys.staffOrderSummary(activeRestaurantId),
    queryFn: ({ signal }) => fetchStaffOrderSummary(activeRestaurantId, { signal }),
    enabled: activeRestaurantId !== null,
    ...buildLiveSyncQueryOptions(KITCHEN_ORDERS_POLL_INTERVAL_MS, {
      background: false,
      streamConnected: isRealtimeConnected,
    }),
  });

  const ordersQuery = useQuery({
    queryKey: menuQueryKeys.staffOrders(
      activeRestaurantId,
      orderStatusFilter,
      isOrderHistoryTab ? ordersPage : 1
    ),
    queryFn: ({ signal }) =>
      fetchStaffOrders(
        {
          restaurant: activeRestaurantId,
          status: orderStatusFilter,
          ...(isOrderHistoryTab ? { page: ordersPage, page_size: KITCHEN_PAGE_SIZE } : {}),
        },
        { signal }
      ),
    enabled: activeRestaurantId !== null && mainTab === "orders",
    ...buildLiveSyncQueryOptions(KITCHEN_ORDERS_POLL_INTERVAL_MS, {
      paused: isMutating,
      background: false,
      streamConnected: isRealtimeConnected,
    }),
  });

  const billsQuery = useQuery({
    queryKey: menuQueryKeys.staffBills(
      activeRestaurantId,
      billStatusFilter,
      isBillHistoryTab ? billsPage : 1
    ),
    queryFn: ({ signal }) =>
      fetchStaffBills(
        {
          restaurant: activeRestaurantId,
          status: billStatusFilter,
          ...(isBillHistoryTab ? { page: billsPage, page_size: KITCHEN_PAGE_SIZE } : {}),
        },
        { signal }
      ),
    enabled: activeRestaurantId !== null && mainTab === "bills",
    ...buildLiveSyncQueryOptions(KITCHEN_ORDERS_POLL_INTERVAL_MS, {
      paused: isMutating,
      background: false,
      streamConnected: isRealtimeConnected,
    }),
  });

  const invalidateKitchenQueries = () => {
    if (activeRestaurantId !== null) {
      queryClient.invalidateQueries({
        queryKey: menuQueryKeys.staffOrdersRoot(activeRestaurantId),
      });
      queryClient.invalidateQueries({ queryKey: menuQueryKeys.staffBillsRoot(activeRestaurantId) });
      queryClient.invalidateQueries({
        queryKey: menuQueryKeys.staffOrderSummary(activeRestaurantId),
      });
    }
    queryClient.invalidateQueries({ queryKey: ["staff", "orders-summary"] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ orderId, nextStatus }) => updateStaffOrderStatus(orderId, nextStatus),
    onMutate: () => setActionError(""),
    onSuccess: invalidateKitchenQueries,
    onError: (err) => {
      setActionError(err?.message || "Could not update order status.");
      setActionErrorKey((prev) => prev + 1);
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: (billId) => markStaffBillPaid(billId),
    onMutate: () => setActionError(""),
    onSuccess: invalidateKitchenQueries,
    onError: (err) => {
      setActionError(err?.message || "Could not mark bill as paid.");
      setActionErrorKey((prev) => prev + 1);
    },
  });

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setKitchenSoundEnabled(next);
    if (next) {
      unlockKitchenAudio().then(() => playKitchenBell({ force: true }));
    }
  };

  const pagedOrders = useMemo(() => normalizeListOrPaged(ordersQuery.data), [ordersQuery.data]);
  const pagedBills = useMemo(() => normalizeListOrPaged(billsQuery.data), [billsQuery.data]);
  const orders = pagedOrders.items;
  const bills = pagedBills.items;

  const pendingCount = useMemo(() => {
    if (typeof summaryQuery.data?.pending_count === "number") {
      return summaryQuery.data.pending_count;
    }
    return orders.filter((order) => order.status === "pending").length;
  }, [summaryQuery.data, orders]);

  const openBillsCount = useMemo(() => {
    if (typeof summaryQuery.data?.open_bills_count === "number") {
      return summaryQuery.data.open_bills_count;
    }
    return billStatusFilter === "open" ? bills.length : 0;
  }, [summaryQuery.data, billStatusFilter, bills.length]);

  if (restaurantsQuery.isLoading) {
    return (
      <section className="sm-card staff-kitchen-state">
        <p className="sm-card-subtitle">Loading kitchen board…</p>
      </section>
    );
  }

  if (restaurants.length === 0) {
    return (
      <section className="sm-card staff-kitchen-state">
        <span className="sm-badge">No Assignment</span>
        <h1 className="sm-card-title">No restaurants assigned yet</h1>
        <p className="sm-card-subtitle">
          Ask an administrator to assign your staff account to a restaurant to receive table orders.
        </p>
      </section>
    );
  }

  const currency = activeRestaurant?.currency || "INR";

  return (
    <div className="staff-kitchen-page">
      <header className="sm-card staff-kitchen-header">
        <div className="staff-kitchen-header__top">
          <div>
            <span className="sm-badge sm-badge--success">
              <ChefHat size={13} aria-hidden="true" />
              <span>Live Kitchen &amp; Billing</span>
            </span>
            <h1 className="staff-kitchen-header__title">Kitchen Orders &amp; Table Bills</h1>
            <p className="sm-card-subtitle">
              Accept incoming table orders to start cooking and add them to the table&apos;s bill,
              or reject unverified orders in one click.
            </p>
          </div>
        </div>

        <RestaurantSelector
          restaurants={restaurants}
          activeRestaurant={activeRestaurant}
          onSelectRestaurant={(nextId) => {
            setOrdersPage(1);
            setBillsPage(1);
            selectRestaurant(nextId);
          }}
          selectId="staff-kitchen-restaurant-select"
        />

        <div className="staff-kitchen-header__toolbar">
          <div
            className="sm-segmented-tabs staff-kitchen-tabs"
            role="tablist"
            aria-label="Kitchen and billing sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === "orders"}
              className={`sm-segmented-tab staff-kitchen-tab ${mainTab === "orders" ? "sm-segmented-tab--active" : ""}`.trim()}
              onClick={() => setMainTab("orders")}
            >
              <Bell size={15} aria-hidden="true" />
              <span>Kitchen Orders</span>
              {pendingCount > 0 && (
                <span className="staff-kitchen-tab__badge">{pendingCount} new</span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === "bills"}
              className={`sm-segmented-tab staff-kitchen-tab ${mainTab === "bills" ? "sm-segmented-tab--active" : ""}`.trim()}
              onClick={() => setMainTab("bills")}
            >
              <Receipt size={15} aria-hidden="true" />
              <span>Table Bills</span>
              {openBillsCount > 0 && (
                <span className="staff-kitchen-tab__badge staff-kitchen-tab__badge--neutral">
                  {openBillsCount}
                </span>
              )}
            </button>
          </div>

          <div className="staff-kitchen-header__controls">
            <TableOrderingToggle restaurant={activeRestaurant} />
            <Button
              variant="secondary"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              title={soundEnabled ? "Mute notification sound" : "Enable notification sound"}
            >
              {soundEnabled ? (
                <Volume2 size={16} aria-hidden="true" />
              ) : (
                <VolumeX size={16} aria-hidden="true" />
              )}
              <span>{soundEnabled ? "Sound On" : "Muted"}</span>
            </Button>
          </div>
        </div>
      </header>

      <FlashAlert
        message={actionError}
        flashKey={actionErrorKey}
        onDismiss={() => setActionError("")}
      />

      {mainTab === "orders" ? (
        <section className="staff-kitchen-section" aria-label="Kitchen orders">
          <div
            className="staff-kitchen-filters"
            role="tablist"
            aria-label="Filter orders by status"
          >
            {ORDER_FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={orderStatusFilter === tab.key}
                className={`staff-kitchen-pill ${orderStatusFilter === tab.key ? "staff-kitchen-pill--active" : ""}`.trim()}
                onClick={() => {
                  setOrderStatusFilter(tab.key);
                  setOrdersPage(1);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {ordersQuery.isLoading ? (
            <div className="sm-card staff-kitchen-empty">Loading kitchen orders…</div>
          ) : orders.length === 0 ? (
            <div className="sm-card staff-kitchen-empty">
              <Clock size={26} aria-hidden="true" />
              <h2>No orders in this view</h2>
              <p className="sm-card-subtitle">
                New table QR orders will appear here automatically every few seconds.
              </p>
            </div>
          ) : (
            <div className="staff-kitchen-grid">
              {orders.map((order) => {
                const isUpdatingThis =
                  statusMutation.isPending && statusMutation.variables?.orderId === order.id;

                return (
                  <article
                    key={order.id}
                    className={`sm-card kitchen-ticket kitchen-ticket--${order.status}`}
                  >
                    <div className="kitchen-ticket__head">
                      <div className="kitchen-ticket__table-wrap">
                        <span className="kitchen-ticket__table-badge">
                          Table {order.table_number}
                        </span>
                        <span className="kitchen-ticket__number">Order #{order.order_number}</span>
                      </div>
                      <div className="kitchen-ticket__meta">
                        <span
                          className={`kitchen-ticket__status kitchen-ticket__status--${order.status}`}
                        >
                          {ORDER_STATUS_LABELS[order.status] || order.status}
                        </span>
                        <span className="kitchen-ticket__time">
                          {formatRelativeTime(order.created_at)}
                        </span>
                      </div>
                    </div>

                    <ul className="kitchen-ticket__items">
                      {(order.items || []).map((line) => (
                        <li key={line.id} className="kitchen-ticket__item">
                          <div className="kitchen-ticket__item-left">
                            <span className="kitchen-ticket__qty">{line.quantity}×</span>
                            <DietaryBadge type={line.dietary_type} compact />
                            <span className="kitchen-ticket__item-name">{line.item_name}</span>
                          </div>
                          <span className="kitchen-ticket__item-price">
                            {formatPrice(
                              line.line_total ?? Number(line.unit_price) * line.quantity,
                              order.currency || currency
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.customer_note && (
                      <p className="kitchen-ticket__note">
                        <strong>Note:</strong> {order.customer_note}
                      </p>
                    )}

                    <div className="kitchen-ticket__footer">
                      <span className="kitchen-ticket__total">
                        Total:{" "}
                        <strong>
                          {formatPrice(order.total_amount, order.currency || currency)}
                        </strong>
                      </span>

                      <div className="kitchen-ticket__actions">
                        {order.status === "pending" && (
                          <>
                            <Button
                              variant="secondary"
                              disabled={isUpdatingThis}
                              onClick={() =>
                                statusMutation.mutate({
                                  orderId: order.id,
                                  nextStatus: "rejected",
                                })
                              }
                            >
                              <XCircle size={15} aria-hidden="true" />
                              <span>Reject</span>
                            </Button>
                            <Button
                              disabled={isUpdatingThis}
                              onClick={() =>
                                statusMutation.mutate({
                                  orderId: order.id,
                                  nextStatus: "preparing",
                                })
                              }
                            >
                              <Check size={15} aria-hidden="true" />
                              <span>Accept</span>
                            </Button>
                          </>
                        )}
                        {order.status === "preparing" && (
                          <>
                            <Button
                              variant="secondary"
                              disabled={isUpdatingThis}
                              onClick={() =>
                                statusMutation.mutate({
                                  orderId: order.id,
                                  nextStatus: "rejected",
                                })
                              }
                            >
                              <span>Cancel</span>
                            </Button>
                            <Button
                              disabled={isUpdatingThis}
                              onClick={() =>
                                statusMutation.mutate({
                                  orderId: order.id,
                                  nextStatus: "ready",
                                })
                              }
                            >
                              <span>Mark Ready</span>
                            </Button>
                          </>
                        )}
                        {order.status === "ready" && (
                          <Button
                            disabled={isUpdatingThis}
                            onClick={() =>
                              statusMutation.mutate({
                                orderId: order.id,
                                nextStatus: "served",
                              })
                            }
                          >
                            <Check size={15} aria-hidden="true" />
                            <span>Mark Served</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {isOrderHistoryTab && (pagedOrders.previous || pagedOrders.next) && (
            <div className="staff-kitchen-pagination">
              <Button
                variant="secondary"
                disabled={!pagedOrders.previous}
                onClick={() => setOrdersPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </Button>
              <span className="staff-kitchen-pagination__info">
                Page {ordersPage} · {pagedOrders.count} total
              </span>
              <Button
                variant="secondary"
                disabled={!pagedOrders.next}
                onClick={() => setOrdersPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </section>
      ) : (
        <section className="staff-kitchen-section" aria-label="Table bills">
          <div className="staff-kitchen-filters" role="tablist" aria-label="Filter bills by status">
            <button
              type="button"
              role="tab"
              aria-selected={billStatusFilter === "open"}
              className={`staff-kitchen-pill ${billStatusFilter === "open" ? "staff-kitchen-pill--active" : ""}`.trim()}
              onClick={() => {
                setBillStatusFilter("open");
                setBillsPage(1);
              }}
            >
              Open / Unpaid
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billStatusFilter === "paid"}
              className={`staff-kitchen-pill ${billStatusFilter === "paid" ? "staff-kitchen-pill--active" : ""}`.trim()}
              onClick={() => {
                setBillStatusFilter("paid");
                setBillsPage(1);
              }}
            >
              Paid History
            </button>
          </div>

          {billsQuery.isLoading ? (
            <div className="sm-card staff-kitchen-empty">Loading table bills…</div>
          ) : bills.length === 0 ? (
            <div className="sm-card staff-kitchen-empty">
              <Receipt size={26} aria-hidden="true" />
              <h2>No {billStatusFilter === "open" ? "unpaid" : "paid"} table bills</h2>
              <p className="sm-card-subtitle">
                Accepted table orders automatically group into each table&apos;s simple-sum bill.
              </p>
            </div>
          ) : (
            <div className="staff-kitchen-grid">
              {bills.map((bill) => {
                const isPaying =
                  markPaidMutation.isPending && markPaidMutation.variables === bill.id;
                return (
                  <article key={bill.id} className="sm-card bill-card">
                    <div className="bill-card__head">
                      <div>
                        <span className="kitchen-ticket__table-badge">
                          Table {bill.table_number}
                        </span>
                        <span className="bill-card__orders-count">
                          {(bill.orders || []).length}{" "}
                          {(bill.orders || []).length === 1 ? "order" : "orders"}
                        </span>
                      </div>
                      <span
                        className={`bill-card__status ${bill.status === "paid" ? "bill-card__status--paid" : "bill-card__status--open"}`}
                      >
                        {bill.status === "paid" ? "Paid" : "Unpaid"}
                      </span>
                    </div>

                    <div className="bill-card__orders">
                      {(bill.orders || []).map((order) => (
                        <div key={order.id} className="bill-card__order-group">
                          <div className="bill-card__order-title">
                            <span>Order #{order.order_number}</span>
                            <span>{formatRelativeTime(order.created_at)}</span>
                          </div>
                          <ul className="bill-card__items">
                            {(order.items || []).map((line) => (
                              <li key={line.id}>
                                <span>
                                  {line.quantity}× {line.item_name}
                                </span>
                                <span>
                                  {formatPrice(
                                    line.line_total ?? Number(line.unit_price) * line.quantity,
                                    bill.currency || currency
                                  )}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className="bill-card__footer">
                      <div>
                        <span className="bill-card__total-label">Total Bill</span>
                        <strong className="bill-card__total-amount">
                          {formatPrice(bill.total_amount, bill.currency || currency)}
                        </strong>
                      </div>
                      {bill.status === "open" && (
                        <Button
                          disabled={isPaying}
                          onClick={() => markPaidMutation.mutate(bill.id)}
                        >
                          <Check size={15} aria-hidden="true" />
                          <span>{isPaying ? "Saving…" : "Mark as Paid"}</span>
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {isBillHistoryTab && (pagedBills.previous || pagedBills.next) && (
            <div className="staff-kitchen-pagination">
              <Button
                variant="secondary"
                disabled={!pagedBills.previous}
                onClick={() => setBillsPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </Button>
              <span className="staff-kitchen-pagination__info">
                Page {billsPage} · {pagedBills.count} total
              </span>
              <Button
                variant="secondary"
                disabled={!pagedBills.next}
                onClick={() => setBillsPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default StaffKitchenPage;
