"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { formInput } from "@/components/shared/form.styles";
import { styles } from "./AccountOrdersScreen.styles";
import { OrderProgress } from "./OrderProgress";
import { useAccountOrdersScreen } from "./useAccountOrdersScreen";

export function AccountOrdersScreen() {
  const {
    isLoading,
    isEmpty,
    orders,
    notice,
    disputeForm,
    setDisputeField,
    disputePending,
    onCancelOrder,
    onConfirmReceipt,
    onToggleDispute,
    onSubmitDispute,
  } = useAccountOrdersScreen();
  if (isLoading) return <p className={styles.loadingText}>Loading orders…</p>;
  if (isEmpty) {
    return (
      <EmptyState emoji="📦" title="No orders yet">
        <p>Your multi-seller orders will appear here with per-shop tracking.</p>
        <Link href="/" className={styles.emptyLink}>
          Start shopping
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className={styles.root}>
      {notice && <p className={styles.noticeText}>{notice}</p>}
      {orders.map((order) => (
        <article key={order.id} className={styles.orderCard}>
          <div className={styles.orderHeader}>
            <div>
              <p className={styles.orderTitle}>Order {order.id}</p>
              <p className={styles.orderMeta}>
                {order.createdAtLabel} · {order.paymentLabel} · {order.itemsCount} item(s)
                {order.couponCode ? ` · Coupon ${order.couponCode}` : ""}
              </p>
            </div>
            <div className={styles.orderTotalWrap}>
              <span className={styles.orderTotal}>{order.totalLabel}</span>
              <StatusBadge status={order.status} />
            </div>
          </div>
          {order.codDetails && (
            <p className={styles.codNote}>
              💵 Pay {order.totalLabel} cash on delivery to {order.codDetails.name},{" "}
              {order.codDetails.address}, {order.codDetails.city} ({order.codDetails.phone})
            </p>
          )}

          <div className={styles.subOrderList}>
            {order.subOrders.map((sub) => (
              <section key={sub.id} className={styles.subOrderCard}>
                <div className={styles.orderHeader}>
                  <Link href={`/shop/${sub.shopSlug}`} className={styles.shopLink}>
                    🏪 {sub.shopName}
                  </Link>
                  <StatusBadge status={sub.status} />
                </div>
                <ul className={styles.itemList}>
                  {sub.items.map((i, idx) => (
                    <li key={idx} className={styles.itemRow}>
                      <span>
                        {i.emoji} {i.title} × {i.quantity}
                        {i.personalizationEntries.map(([k, v]) => (
                          <span key={k} className={styles.personalization}>
                            {" "}
                            · {k}: {v}
                          </span>
                        ))}
                      </span>
                      <span className={styles.itemPrice}>{i.lineTotalLabel}</span>
                    </li>
                  ))}
                </ul>
                {sub.trackingNote && <p className={styles.trackingNote}>🚚 {sub.trackingNote}</p>}
                <OrderProgress sub={sub} />
                <div className={styles.subActions}>
                  {sub.canConfirmReceipt && (
                    <button onClick={() => onConfirmReceipt(sub.id)} className={styles.confirmButton}>
                      Confirm receipt
                    </button>
                  )}
                  {sub.canDispute && (
                    <button onClick={() => onToggleDispute(sub.id)} className={styles.disputeButton}>
                      ⚖️ Open dispute
                    </button>
                  )}
                </div>
                {sub.disputeOpen && (
                  <form className={styles.disputeForm} onSubmit={onSubmitDispute}>
                    <input
                      className={formInput}
                      placeholder="Reason (e.g. Item arrived damaged)"
                      required
                      value={disputeForm.reason}
                      onChange={(e) => setDisputeField("reason", e.target.value)}
                    />
                    <textarea
                      className={formInput}
                      rows={3}
                      placeholder="Describe the problem…"
                      required
                      value={disputeForm.description}
                      onChange={(e) => setDisputeField("description", e.target.value)}
                    />
                    <button disabled={disputePending} className={styles.disputeSubmit}>
                      Submit dispute
                    </button>
                  </form>
                )}
              </section>
            ))}
          </div>

          {order.canCancel && (
            <button onClick={() => onCancelOrder(order.id)} className={styles.cancelButton}>
              Cancel order
            </button>
          )}
        </article>
      ))}
    </div>
  );
}
