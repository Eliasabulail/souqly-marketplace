import { getDb } from "./db";
import * as schema from "./schema";
import { seedCategories, seedCoupons, seedProducts, seedShops, seedUsers } from "./seed-data";

/**
 * Seed Supabase PostgreSQL with the demo marketplace (users, shops,
 * categories, products, coupons). Requires DATABASE_URL.
 * Run: pnpm --filter @ai-store/api seed
 * Create tables first with drizzle-kit push (see README).
 */
async function main() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not set. Demo mode needs no seed — data is in memory.");
    process.exit(1);
  }
  await db
    .insert(schema.users)
    .values(seedUsers.map((u) => ({ id: u.id, email: u.email, displayName: u.displayName, roles: u.roles })))
    .onConflictDoNothing();
  await db
    .insert(schema.shops)
    .values(
      seedShops.map((s) => ({
        id: s.id,
        slug: s.slug,
        name: s.name,
        ownerId: s.ownerId,
        tagline: s.tagline,
        brandColor: s.brandColor,
        rating: s.rating,
        reviewsCount: s.reviewsCount,
        salesCount: s.salesCount,
        status: s.status,
      })),
    )
    .onConflictDoNothing();
  await db
    .insert(schema.categories)
    .values(seedCategories.map((c, i) => ({ ...c, sortOrder: i })))
    .onConflictDoNothing();
  await db
    .insert(schema.products)
    .values(
      seedProducts.map((p) => ({
        id: p.id,
        shopId: p.shopId,
        slug: p.slug,
        title: p.title,
        description: p.description,
        categorySlug: p.categorySlug,
        priceCents: p.priceCents,
        compareAtCents: p.compareAtCents,
        stock: p.stock,
        soldCount: p.soldCount,
        rating: p.rating,
        reviewsCount: p.reviewsCount,
        gradient: p.gradient,
        emoji: p.emoji,
        imageUrl: p.imageUrl,
        images: p.images,
        deliveryDays: p.deliveryDays,
        isDigital: p.isDigital,
        freeShipping: p.freeShipping,
        shippingCents: p.shippingCents,
        attributes: p.attributes,
        personalizationFields: p.personalizationFields,
        tags: p.tags,
        status: p.status,
      })),
    )
    .onConflictDoNothing();
  await db
    .insert(schema.coupons)
    .values(
      seedCoupons.map((c) => ({
        id: c.id,
        shopId: c.shopId,
        code: c.code,
        percentOff: c.percentOff,
        description: c.description,
        active: c.active,
      })),
    )
    .onConflictDoNothing();
  console.log(
    `Seeded ${seedUsers.length} users, ${seedShops.length} shops, ${seedCategories.length} categories, ${seedProducts.length} products, ${seedCoupons.length} coupons.`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
