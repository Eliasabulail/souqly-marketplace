import { ProductCard } from "@/components/ProductCard";
import type { ProductView } from "@/lib/models/catalog";
import { styles } from "./ProductRow.styles";

/**
 * Flash-deals rail: horizontal snap-scroll cards on mobile (bleeding to the
 * screen edges), regular grid from md up.
 */
export function ProductRow({ products }: { products: ProductView[] }) {
  if (!products.length) {
    return <p className={styles.emptyText}>No deals right now — check back soon.</p>;
  }
  return (
    <div className={styles.rail}>
      {products.map((p) => (
        <div key={p.id} className={styles.item}>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}
