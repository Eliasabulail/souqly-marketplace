import type { Product } from "@ai-store/shared";
import { useCart } from "@/stores/cart";

/** Interactive leaf of ProductCard — keeps the card itself a Server Component. */
export function useAddToCartButton(product: Product) {
  const add = useCart((s) => s.add);
  return { onAdd: () => add(product) };
}
