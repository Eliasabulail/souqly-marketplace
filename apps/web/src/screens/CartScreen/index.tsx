"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ProductImage } from "@/components/ProductImage";
import { styles } from "./CartScreen.styles";
import { useCartScreen } from "./useCartScreen";

export function CartScreen() {
  const { groups, isEmpty, count, totalLabel, mixedCart, onRemove, onDecrease, onIncrease } = useCartScreen();

  if (isEmpty) {
    return (
      <div className={styles.emptyWrap}>
        <EmptyState emoji="🛒" title="Your cart is empty">
          <p>Browse the marketplace or let the AI assistant hunt across all sellers for you.</p>
          <div className={styles.emptyActions}>
            <Link href="/" className={styles.primaryLink}>
              Start shopping
            </Link>
            <Link href="/chat" className={styles.darkLink}>
              ✨ Ask AI
            </Link>
          </div>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>Cart ({count})</h1>
      <p className={styles.subtitle}>Grouped by seller — each shop ships (or delivers) its own part.</p>

      <div className={styles.layout}>
        <div className={styles.groupList}>
          {groups.map((group) => (
            <section key={group.shopId} className={styles.groupCard}>
              <p className={styles.groupTitle}>
                🏪{" "}
                <Link href={`/shop/${group.shopSlug}`} className={styles.shopLink}>
                  {group.shopName}
                </Link>
                <span className={styles.groupSubtotal}>subtotal {group.subtotalLabel}</span>
              </p>
              <ul className={styles.itemList}>
                {group.items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <ProductImage
                      imageUrl={item.imageUrl}
                      gradient={item.gradient}
                      emoji={item.emoji}
                      alt={item.title}
                      className={styles.itemImage}
                      emojiClassName={styles.itemEmoji}
                    />
                    <div className={styles.itemBody}>
                      <Link href={`/product/${item.slug}`} className={styles.itemTitle}>
                        {item.title}
                      </Link>
                      {item.personalizationEntries.map(([k, v]) => (
                        <p key={k} className={styles.personalization}>
                          {k}: {v}
                        </p>
                      ))}
                      <p className={styles.deliveryNote}>
                        {item.isDigital
                          ? "⚡ Instant download (Paddle/Stripe)"
                          : "📦 Physical · 💵 COD available"}
                      </p>
                      <div className={styles.itemActions}>
                        <span className={styles.itemPrice}>{item.lineTotalLabel}</span>
                        <span className={styles.quantityControls}>
                          <button
                            aria-label="Decrease quantity"
                            className={styles.quantityButton}
                            onClick={() => onDecrease(item)}
                          >
                            −
                          </button>
                          <span className={styles.quantityValue}>{item.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            className={styles.quantityButton}
                            onClick={() => onIncrease(item)}
                          >
                            +
                          </button>
                        </span>
                        <button className={styles.removeButton} onClick={() => onRemove(item.id)}>
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <aside className={styles.summary}>
          <h2 className={styles.summaryTitle}>Order summary</h2>
          <dl className={styles.summaryList}>
            {groups.map((g) => (
              <div key={g.shopId} className={styles.summaryRow}>
                <dt className={styles.summaryLabel}>{g.shopName}</dt>
                <dd className={styles.summaryValue}>{g.subtotalLabel}</dd>
              </div>
            ))}
            <div className={styles.summaryTotalRow}>
              <dt>Subtotal</dt>
              <dd>{totalLabel}</dd>
            </div>
          </dl>
          <p className={styles.summaryNote}>Shipping, coupons and COD fee are calculated at checkout.</p>
          {mixedCart && (
            <p className={styles.mixedCartNote}>
              Mixed digital + physical cart: pay by Stripe, or split into two orders to use Paddle (digital) /
              Cash on Delivery (physical).
            </p>
          )}
          <Link href="/checkout" className={styles.checkoutLink}>
            Go to checkout
          </Link>
          <Link href="/" className={styles.continueLink}>
            Continue shopping
          </Link>
        </aside>
      </div>

      {mixedCart && (
        <p className={styles.mixedCartNoteMobile}>
          Mixed digital + physical cart: pay by Stripe, or split into two orders to use Paddle (digital) /
          Cash on Delivery (physical).
        </p>
      )}

      {/* Sticky summary + checkout bar (mobile), above the bottom tab bar. */}
      <div
        className={styles.stickyBar}
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom))" }}
      >
        <p className={styles.stickyNote}>Shipping, coupons & COD fee at checkout.</p>
        <div className={styles.stickyRow}>
          <div className={styles.stickyTotalWrap}>
            <p className={styles.stickyLabel}>Subtotal</p>
            <p className={styles.stickyTotal}>{totalLabel}</p>
          </div>
          <Link href="/checkout" className={styles.stickyCheckoutLink}>
            Checkout ({count})
          </Link>
        </div>
      </div>
    </div>
  );
}
