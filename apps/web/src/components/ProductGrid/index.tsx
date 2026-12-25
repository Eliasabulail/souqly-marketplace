import { ProductCard } from "@/components/ProductCard";
import type { ProductView } from "@/lib/models/catalog";
import { styles } from "./ProductGrid.styles";

export function ProductGrid({ products }: { products: ProductView[] }) {
  if (!products.length) {
    return (
      <p className={styles.emptyText}>No products match. Try the AI assistant — it searches every seller.</p>
    );
  }
  return (
    <div className={styles.grid}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
