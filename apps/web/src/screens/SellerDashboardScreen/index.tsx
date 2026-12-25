"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerDashboardScreen.styles";
import { useSellerDashboardScreen } from "./useSellerDashboardScreen";

export function SellerDashboardScreen() {
  const { isLoading, isError, cards, recentSubOrders, topProducts } = useSellerDashboardScreen();
  if (isLoading) return <p className={styles.loadingText}>Loading dashboard…</p>;
  if (isError) {
    return (
      <div className={styles.noShopCard}>
        <p className={styles.noShopTitle}>No shop yet</p>
        <Link href="/sell" className={styles.createShopLink}>
          Create your shop
        </Link>
      </div>
    );
  }
  return (
    <div className={styles.root}>
      <div className={styles.cardsGrid}>
        {cards.map((c) => (
          <div key={c.label} className={styles.statCard}>
            <p className={styles.statIcon}>{c.icon}</p>
            <p className={styles.statValue}>{c.value}</p>
            <p className={styles.statLabel}>{c.label}</p>
          </div>
        ))}
      </div>

      <div className={styles.panelsGrid}>
        <section className={styles.statCard}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Recent orders</h2>
            <Link href="/seller/orders" className={styles.panelLink}>
              Manage →
            </Link>
          </div>
          {recentSubOrders.length === 0 && <p className={styles.emptyText}>No orders yet.</p>}
          <ul className={styles.panelList}>
            {recentSubOrders.map((sub) => (
              <li key={sub.id} className={styles.orderRow}>
                <div className={styles.orderBody}>
                  <p className={styles.orderTitle}>{sub.itemsSummary}</p>
                  <p className={styles.orderMeta}>
                    {sub.paymentLabel} · {sub.createdAtLabel}
                  </p>
                </div>
                <div className={styles.orderSide}>
                  <p className={styles.noShopTitle}>{sub.sellerEarningsLabel}</p>
                  <StatusBadge status={sub.status} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.statCard}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Top products</h2>
            <Link href="/seller/products/new" className={styles.panelLink}>
              + Add product
            </Link>
          </div>
          {topProducts.length === 0 && (
            <p className={styles.emptyText}>
              No products yet — add your first with the AI listing assistant.
            </p>
          )}
          <ul className={styles.panelList}>
            {topProducts.map((p) => (
              <li key={p.id} className={styles.productRow}>
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={p.title}
                  className={styles.productImage}
                  emojiClassName={styles.productEmoji}
                />
                <div className={styles.productBody}>
                  <p className={styles.orderTitle}>{p.title}</p>
                  <p className={styles.orderMeta}>
                    {p.soldCountLabel} sold · {p.stock} in stock
                  </p>
                </div>
                <p className={styles.noShopTitle}>{p.priceLabel}</p>
              </li>
            ))}
          </ul>
          <div className={styles.tipNote}>
            🤖 Tip: products with clear keywords in the title get found by the AI shopping agent more often.
          </div>
        </section>
      </div>
    </div>
  );
}
