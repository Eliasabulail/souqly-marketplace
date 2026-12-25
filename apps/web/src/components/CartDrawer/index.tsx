"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { styles } from "./CartDrawer.styles";
import { useCartDrawer } from "./useCartDrawer";

export function CartDrawer() {
  const { visible, groups, count, totalLabel, onClose, onRemove, onDecrease, onIncrease } = useCartDrawer();
  if (!visible) return null;
  return (
    <div className={styles.overlay} onClick={onClose}>
      <aside className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>🛒 Cart ({count})</h2>
          <button onClick={onClose} className={styles.closeButton} aria-label="Close cart">
            ×
          </button>
        </div>
        <div className={styles.body}>
          {groups.length === 0 && (
            <p className={styles.emptyText}>
              Your cart is empty. Ask the AI assistant to find something across all sellers.
            </p>
          )}
          {groups.map((group) => (
            <section key={group.shopId}>
              <p className={styles.groupTitle}>
                🏪 {group.shopName}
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
                      <p className={styles.itemTitle}>{item.title}</p>
                      {item.personalizationEntries.map(([k, v]) => (
                        <p key={k} className={styles.personalization}>
                          {k}: {v}
                        </p>
                      ))}
                      <p className={styles.deliveryNote}>
                        {item.isDigital ? "⚡ Instant download" : "💵 COD available"}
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
        {groups.length > 0 && (
          <div
            className={styles.footer}
            style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
          >
            <div className={styles.totalRow}>
              <span>Total (before shipping/fees)</span>
              <span>{totalLabel}</span>
            </div>
            <Link href="/checkout" onClick={onClose} className={styles.checkoutLink}>
              Checkout
            </Link>
            <p className={styles.footerNote}>
              Items ship per seller. Digital = Paddle/Stripe · Physical = Stripe or Cash on Delivery.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
