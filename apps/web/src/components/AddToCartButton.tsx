"use client";

import type { Product } from "@ai-store/shared";
import { useCart } from "@/stores/cart";

/** Interactive leaf of ProductCard — keeps the card itself a Server Component. */
export function AddToCartButton({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  return (
    <button
      type="button"
      onClick={() => add(product)}
      className="mt-1 min-h-[44px] w-full rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-[0.98] sm:min-h-0"
    >
      Add to cart
    </button>
  );
}
