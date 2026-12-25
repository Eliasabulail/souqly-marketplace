import Link from "next/link";
import { AiHero } from "@/components/AiHero";
import { Countdown } from "@/components/Countdown";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductRow } from "@/components/ProductRow";
import { Stars } from "@/components/Stars";
import { styles } from "./HomeScreen.styles";
import { getHomeScreenData } from "./useHomeScreen";

export async function HomeScreen() {
  const { categories, deals, recommended, shops } = await getHomeScreenData();

  return (
    <div className={styles.root}>
      {/* Hero */}
      <section className={styles.hero}>
        <h1 className={styles.heroTitle}>Every seller. One AI that knows the whole souq.</h1>
        <p className={styles.heroText}>
          Shop across many sellers like a big marketplace — or just tell the AI what you want and it finds,
          compares and carts it for you. Cash on Delivery available.
        </p>
        <AiHero />
        <div className={styles.heroPerks}>
          <span>💵 Cash on Delivery</span>
          <span>⚡ Instant digital delivery</span>
          <span>🛡️ Buyer protection</span>
          <span>🏪 Sell with 10% commission</span>
        </div>
      </section>

      {/* Categories */}
      <section className={styles.categoriesSection}>
        <h2 className={styles.sectionTitle}>Shop by category</h2>
        <div className={styles.categoryRail}>
          {categories.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className={styles.categoryCard}>
              <div className={styles.categoryEmoji}>{c.emoji}</div>
              <p className={styles.categoryName}>{c.name}</p>
              <p className={styles.categoryDescription}>{c.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash deals */}
      <section className={styles.section}>
        <div className={styles.flashDealsHeader}>
          <h2 className={styles.flashDealsTitle}>⚡ Flash Deals</h2>
          <Countdown />
          <Link href="/search?sort=discount" className={styles.seeAllLink}>
            See all deals →
          </Link>
        </div>
        <ProductRow products={deals} />
      </section>

      {/* Recommended */}
      <section className={styles.section}>
        <div className={styles.recommendedHeader}>
          <h2 className={styles.flashDealsTitle}>✨ Recommended for you</h2>
          <span className={styles.recommendedNote}>AI picks from best sellers across all shops</span>
        </div>
        <ProductGrid products={recommended} />
      </section>

      {/* Shops */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>🏪 Top sellers</h2>
        <div className={styles.shopRail}>
          {shops.map((shop) => (
            <Link key={shop.id} href={`/shop/${shop.slug}`} className={styles.shopCard}>
              <div className={styles.shopAvatar} style={{ backgroundColor: shop.brandColor }}>
                {shop.initial}
              </div>
              <p className={styles.shopName}>{shop.name}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} />
              <p className={styles.shopTagline}>{shop.tagline}</p>
              <p className={styles.shopSales}>{shop.salesCountLabel} sales</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sell CTA */}
      <section className={styles.sellCta}>
        <h2 className={styles.sellCtaTitle}>Sell on Souqly — AI writes your listings</h2>
        <p className={styles.sellCtaText}>
          Open a shop in minutes. The AI listing assistant turns keywords into titles, descriptions and tags.
          You keep the sale minus a flat 10% commission. COD orders included.
        </p>
        <Link href="/sell" className={styles.sellCtaLink}>
          Open your shop
        </Link>
      </section>
    </div>
  );
}
