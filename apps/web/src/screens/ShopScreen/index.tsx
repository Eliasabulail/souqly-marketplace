import Link from "next/link";
import { Listing } from "@/components/Listing";
import { Stars } from "@/components/Stars";
import { styles } from "./ShopScreen.styles";
import type { ShopScreenProps } from "./ShopScreen.types";
import { getShopScreenData } from "./useShopScreen";

export async function ShopScreen({ params }: ShopScreenProps) {
  const { shop, initial } = await getShopScreenData(params);
  if (!shop) {
    return (
      <div className={styles.notFound}>
        <p className={styles.notFoundTitle}>Shop not found</p>
        <p className={styles.mutedText}>This shop may be pending approval or suspended.</p>
        <Link href="/" className={styles.backLink}>
          ← Back to marketplace
        </Link>
      </div>
    );
  }
  return (
    <div className={styles.root}>
      <section className={styles.headerCard}>
        <div className={styles.headerRow}>
          <div className={styles.avatar} style={{ backgroundColor: shop.brandColor }}>
            {shop.initial}
          </div>
          <div className={styles.headerBody}>
            <h1 className={styles.title}>{shop.name}</h1>
            <Stars rating={shop.rating} count={shop.reviewsCount} />
            <p className={styles.mutedText}>{shop.tagline}</p>
            <p className={styles.salesLine}>
              {shop.salesCountLabel} sales · {shop.productsCount} products · Seller since{" "}
              {shop.sellerSinceYear}
            </p>
          </div>
          <Link href={`/chat?shop=${shop.slug}`} className={styles.askAiLink}>
            ✨ Ask AI about this shop
          </Link>
        </div>
      </section>
      <div className={styles.listingWrap}>
        <Listing initial={initial} />
      </div>
    </div>
  );
}
