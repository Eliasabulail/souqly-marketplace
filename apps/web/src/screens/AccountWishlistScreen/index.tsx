"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ProductGrid } from "@/components/ProductGrid";
import { styles } from "./AccountWishlistScreen.styles";
import { useAccountWishlistScreen } from "./useAccountWishlistScreen";

export function AccountWishlistScreen() {
  const { isLoading, isEmpty, products, removeOptions, onRemove } = useAccountWishlistScreen();
  if (isLoading) return <p className={styles.loadingText}>Loading wishlist…</p>;
  if (isEmpty) {
    return (
      <EmptyState emoji="❤️" title="Wishlist is empty">
        <p>Tap the heart on any product to save it here.</p>
        <Link href="/" className={styles.emptyLink}>
          Discover products
        </Link>
      </EmptyState>
    );
  }
  return (
    <div>
      <ProductGrid products={products} />
      <div className={styles.removeList}>
        {removeOptions.map((p) => (
          <button key={p.id} onClick={() => onRemove(p.id)} className={styles.removeButton}>
            ✕ Remove {p.shortTitle}…
          </button>
        ))}
      </div>
    </div>
  );
}
