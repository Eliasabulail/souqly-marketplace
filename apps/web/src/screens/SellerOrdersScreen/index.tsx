"use client";

import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerOrdersScreen.styles";
import { useSellerOrdersScreen } from "./useSellerOrdersScreen";

export function SellerOrdersScreen() {
  const { isLoading, filter, setFilter, filters, notice, orders, isEmpty, statusPending, onSetStatus } =
    useSellerOrdersScreen();

  if (isLoading) return <p className={styles.loadingText}>Loading orders…</p>;

  return (
    <div>
      <div className={styles.filters}>
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`${styles.filterButton} ${
              filter === f.value ? styles.filterActive : styles.filterInactive
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {notice && <p className={styles.noticeText}>{notice}</p>}
      {isEmpty && (
        <EmptyState emoji="📦" title="No orders here">
          <p>Orders for your shop will appear here. COD orders need your confirmation before shipping.</p>
        </EmptyState>
      )}
      <div className={styles.list}>
        {orders.map((sub) => (
          <article key={sub.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <p className={styles.cardTitle}>
                  {sub.paymentLabel} · {sub.id}
                </p>
                <p className={styles.cardMeta}>
                  Buyer {sub.buyerEmail} · {sub.createdAtLabel}
                </p>
              </div>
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
            {sub.codDetails && (
              <p className={styles.codNote}>
                💵 Deliver to {sub.codDetails.name}, {sub.codDetails.address}, {sub.codDetails.city} · 📞{" "}
                {sub.codDetails.phone}
              </p>
            )}
            <dl className={styles.totalsGrid}>
              <div>
                <dt className={styles.personalization}>Subtotal</dt>
                <dd className={styles.totalValue}>{sub.subtotalLabel}</dd>
              </div>
              <div>
                <dt className={styles.personalization}>Shipping</dt>
                <dd className={styles.totalValue}>{sub.shippingLabel}</dd>
              </div>
              <div>
                <dt className={styles.personalization}>Commission ({sub.commissionPercentLabel})</dt>
                <dd className={styles.commissionValue}>−{sub.commissionLabel}</dd>
              </div>
              <div>
                <dt className={styles.personalization}>You earn</dt>
                <dd className={styles.earningsValue}>{sub.sellerEarningsLabel}</dd>
              </div>
            </dl>
            {sub.showCodNote && (
              <p className={styles.codEarningsNote}>
                Earnings are credited only after you mark the parcel delivered & cash collected.
              </p>
            )}
            <div className={styles.actions}>
              {sub.actions.map((a) => (
                <button
                  key={a.status}
                  disabled={statusPending}
                  onClick={() => onSetStatus(sub.id, a.status)}
                  className={a.primary ? styles.primaryAction : styles.secondaryAction}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
