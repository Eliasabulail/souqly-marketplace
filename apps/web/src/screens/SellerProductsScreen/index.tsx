"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ProductImage } from "@/components/ProductImage";
import { StatusBadge } from "@/components/StatusBadge";
import { styles } from "./SellerProductsScreen.styles";
import { useSellerProductsScreen } from "./useSellerProductsScreen";

export function SellerProductsScreen() {
  const { isLoading, isEmpty, products, onDelete } = useSellerProductsScreen();

  return (
    <div>
      <div className={styles.header}>
        <h2 className={styles.title}>Your products</h2>
        <Link href="/seller/products/new" className={styles.addLink}>
          + Add product (AI assist)
        </Link>
      </div>
      {isLoading && <p className={styles.loadingText}>Loading products…</p>}
      {isEmpty && (
        <EmptyState emoji="🛍️" title="No products yet">
          <p>
            Add your first product — the AI listing assistant writes the title and description from keywords.
          </p>
        </EmptyState>
      )}
      <div className={styles.list}>
        {products.map((p) => (
          <article key={p.id} className={styles.card}>
            <ProductImage
              imageUrl={p.imageUrl}
              gradient={p.gradient}
              emoji={p.emoji}
              alt={p.title}
              className={styles.productImage}
              emojiClassName={styles.productEmoji}
            />
            <div className={styles.cardBody}>
              <Link href={`/product/${p.slug}`} className={styles.productTitle}>
                {p.title}
              </Link>
              <p className={styles.productMeta}>
                {p.categoryLabel} · {p.typeLabel} · {p.soldCountLabel} sold · {p.stock} in stock · ★{" "}
                {p.ratingLabel}
              </p>
            </div>
            <div className={styles.priceWrap}>
              <p className={styles.price}>{p.priceLabel}</p>
              {p.compareAtCents && <p className={styles.compareAtPrice}>{p.compareAtLabel}</p>}
            </div>
            <StatusBadge status={p.status} />
            <div className={styles.actions}>
              <Link href={`/seller/products/${p.id}`} className={styles.editLink}>
                Edit
              </Link>
              <button onClick={() => onDelete(p)} className={styles.deleteButton}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
