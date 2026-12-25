import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductImage } from "@/components/ProductImage";
import { Stars } from "@/components/Stars";
import type { ProductView } from "@/lib/models/catalog";
import { styles } from "./ProductCard.styles";

/**
 * Server Component card. Real product photo when the listing has one,
 * gradient + emoji placeholder otherwise. Price/discount/sold labels are
 * precomputed by the catalog model mapper, so there is no logic to extract.
 */
export function ProductCard({ product }: { product: ProductView }) {
  return (
    <article className={styles.root}>
      <Link href={`/product/${product.slug}`} className={styles.imageLink} aria-label={product.title}>
        <ProductImage
          imageUrl={product.imageUrl}
          gradient={product.gradient}
          emoji={product.emoji}
          alt={product.title}
          className={styles.image}
          emojiClassName={styles.imageEmoji}
        />
        {product.discountPercent && <span className={styles.discountBadge}>-{product.discountPercent}%</span>}
        {product.isDigital && <span className={styles.instantBadge}>⚡ Instant</span>}
      </Link>
      <div className={styles.body}>
        <Link href={`/product/${product.slug}`} className={styles.titleLink}>
          {product.title}
        </Link>
        <div className={styles.ratingRow}>
          <Stars rating={product.rating} />
          <span className={styles.soldCount}>{product.soldCountLabel} sold</span>
        </div>
        <p className={styles.shopLine}>
          <Link href={`/shop/${product.shopSlug}`} className={styles.shopLink}>
            {product.shopName}
          </Link>
        </p>
        <div className={styles.priceRow}>
          <span className={styles.price}>{product.priceLabel}</span>
          {product.compareAtCents && <span className={styles.compareAtPrice}>{product.compareAtLabel}</span>}
        </div>
        <div className={styles.badgeRow}>
          {product.isDigital ? (
            <span className={styles.successBadge}>⚡ Instant download</span>
          ) : (
            <>
              {product.freeShipping && <span className={styles.successBadge}>Free shipping</span>}
              <span className={styles.codBadge}>💵 COD</span>
              <span className={styles.deliveryBadge}>~{product.deliveryDays} days</span>
            </>
          )}
        </div>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
