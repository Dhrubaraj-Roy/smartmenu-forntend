import { CheckCircle2, ClipboardList, Clock, ShoppingBag, Trash2, Utensils, X } from "lucide-react";
import { useEffect } from "react";

import Button from "@/components/Button";
import DietaryBadge from "@/components/DietaryBadge";
import { getTableOrderStatusMeta } from "@/helpers/tableOrders";
import DishQuantityControl from "@/pages/PublicMenuPage/components/DishQuantityControl";
import "./styles.css";

function formatOrderTime(isoString) {
  if (!isoString) {
    return "";
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const TableOrderDrawer = ({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  tableNumber,
  restaurantName,
  cartItems = [],
  customerNote = "",
  onCustomerNoteChange,
  onAddItem,
  onDecreaseItem,
  onRemoveItem,
  onClearCart,
  onSubmitOrder,
  isSubmitting = false,
  isCartLimitReached = false,
  maxOrderItems = 50,
  submitError = "",
  submitSuccessMessage = "",
  ordersData = null,
}) => {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const orders = ordersData?.orders || [];
  const lastPaidBill = ordersData?.last_paid_bill || null;

  return (
    <div
      className="table-order-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <section
        className="table-order-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="table-order-drawer-title"
      >
        <header className="table-order-drawer__header">
          <div>
            <span className="table-order-drawer__eyebrow">
              {restaurantName} · Table {tableNumber}
            </span>
            <h2 id="table-order-drawer-title" className="table-order-drawer__title">
              Table Orders
            </h2>
          </div>
          <button
            type="button"
            className="table-order-drawer__close"
            onClick={onClose}
            aria-label="Close table order drawer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div
          className="sm-segmented-tabs table-order-drawer__tabs"
          role="tablist"
          aria-label="Cart and order status"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "cart"}
            className={`sm-segmented-tab ${activeTab === "cart" ? "sm-segmented-tab--active" : ""}`.trim()}
            onClick={() => onTabChange?.("cart")}
          >
            <ShoppingBag size={15} aria-hidden="true" />
            <span>Your Cart ({cartCount})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            className={`sm-segmented-tab ${activeTab === "orders" ? "sm-segmented-tab--active" : ""}`.trim()}
            onClick={() => onTabChange?.("orders")}
          >
            <ClipboardList size={15} aria-hidden="true" />
            <span>My Orders ({orders.length})</span>
          </button>
        </div>

        <div className="table-order-drawer__body">
          {submitSuccessMessage && (
            <div className="table-order-alert table-order-alert--success" role="status">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{submitSuccessMessage}</span>
            </div>
          )}

          {submitError && (
            <div className="table-order-alert table-order-alert--error" role="alert">
              <span>{submitError}</span>
            </div>
          )}

          {activeTab === "cart" ? (
            cartItems.length === 0 ? (
              <div className="table-order-empty">
                <Utensils size={28} aria-hidden="true" />
                <h3>Your table cart is empty</h3>
                <p>
                  Tap <strong>+ Add</strong> on any available dish to order directly from Table{" "}
                  {tableNumber}.
                </p>
                {orders.length > 0 && (
                  <Button variant="secondary" onClick={() => onTabChange?.("orders")}>
                    View My Orders
                  </Button>
                )}
              </div>
            ) : (
              <div className="table-order-cart">
                <div className="table-order-cart__head">
                  <span>
                    {cartCount} {cartCount === 1 ? "dish" : "dishes"} selected
                  </span>
                  <button type="button" className="table-order-cart__clear" onClick={onClearCart}>
                    Clear cart
                  </button>
                </div>

                <ul className="table-order-cart__list">
                  {cartItems.map((item) => (
                    <li key={item.id} className="table-order-cart__item">
                      <div className="table-order-cart__item-info">
                        <div className="table-order-cart__item-top">
                          <DietaryBadge type={item.dietary_type} />
                          <span className="table-order-cart__item-name">{item.name}</span>
                        </div>
                      </div>

                      <div className="table-order-cart__item-controls">
                        <DishQuantityControl
                          item={item}
                          quantity={item.quantity}
                          compact
                          mode="stepper"
                          isAddDisabled={isCartLimitReached}
                          onAdd={onAddItem}
                          onDecrease={onDecreaseItem}
                        />
                        <button
                          type="button"
                          className="table-order-cart__remove"
                          onClick={() => onRemoveItem?.(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {isCartLimitReached && (
                  <div className="table-order-alert table-order-alert--warning" role="status">
                    <span>
                      Maximum {maxOrderItems} dishes per order reached. Send this order first or
                      reduce quantities before adding more.
                    </span>
                  </div>
                )}

                <label className="table-order-note">
                  <span className="table-order-note__label">Kitchen note (optional)</span>
                  <textarea
                    rows={2}
                    maxLength={300}
                    className="table-order-note__input"
                    placeholder="e.g. Less spicy, extra chutney, serve together"
                    value={customerNote}
                    onChange={(event) => onCustomerNoteChange?.(event.target.value)}
                  />
                </label>

                <div className="table-order-summary">
                  <p className="table-order-summary__hint">
                    Your order will be sent straight to the kitchen for Table {tableNumber}.
                  </p>
                  <Button
                    className="table-order-summary__submit"
                    onClick={onSubmitOrder}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Sending to kitchen…" : "Send Order to Kitchen"}
                  </Button>
                </div>
              </div>
            )
          ) : (
            <div className="table-order-history">
              {lastPaidBill && orders.length === 0 && (
                <div className="table-bill-card table-bill-card--paid">
                  <div>
                    <span className="table-bill-card__label">Previous Visit Settled</span>
                    <p className="table-bill-card__hint">
                      Thank you for dining with us! You can place a new order anytime.
                    </p>
                  </div>
                </div>
              )}

              {orders.length === 0 ? (
                <div className="table-order-empty">
                  <Clock size={26} aria-hidden="true" />
                  <h3>No active orders for Table {tableNumber} yet</h3>
                  <p>Add dishes from the menu and tap Send Order to notify the kitchen.</p>
                </div>
              ) : (
                <div className="table-order-tickets">
                  {orders.map((order) => {
                    const statusMeta = getTableOrderStatusMeta(order.status);
                    return (
                      <article key={order.id} className="table-order-ticket">
                        <div className="table-order-ticket__head">
                          <div>
                            <strong>Order #{order.order_number}</strong>
                            <span className="table-order-ticket__time">
                              {formatOrderTime(order.created_at)}
                            </span>
                          </div>
                          <span
                            className={`table-order-status table-order-status--${statusMeta.tone}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        <ul className="table-order-ticket__items">
                          {(order.items || []).map((line) => (
                            <li key={line.id}>
                              <span>
                                {line.quantity}× {line.item_name}
                              </span>
                            </li>
                          ))}
                        </ul>

                        {order.customer_note && (
                          <p className="table-order-ticket__note">Note: {order.customer_note}</p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default TableOrderDrawer;
