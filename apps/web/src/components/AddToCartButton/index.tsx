"use client";

import type { Product } from "@ai-store/shared";
import { styles } from "./AddToCartButton.styles";
import { useAddToCartButton } from "./useAddToCartButton";

/** Interactive leaf of ProductCard — keeps the card itself a Server Component. */
export function AddToCartButton({ product }: { product: Product }) {
  const { onAdd } = useAddToCartButton(product);
  return (
    <button type="button" onClick={onAdd} className={styles.button}>
      Add to cart
    </button>
  );
}
