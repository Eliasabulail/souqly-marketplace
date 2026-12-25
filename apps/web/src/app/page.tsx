import Link from "next/link";
import { AiHero, Countdown } from "@/components/HomeBits";
import { ProductGrid, ProductRow } from "@/components/ProductCard";
import { Stars } from "@/components/ui";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";

/** Dynamic shell + 60s fetch data cache (see lib/api getCached):
 *  never serves an empty catalog baked at build time. */
export const dynamic = "force-dynamic";

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [categories, deals, recommended, shops] = await Promise.all([
    safe(() => catalogAdapter.categories(), []),
    safe(() => catalogAdapter.deals(12), []),
    safe(() => catalogAdapter.recommendations(undefined, 12), []),
    safe(() => catalogAdapter.shops(), []),
  ]);

  return (
    <div className="pb-4">
      {/* Hero */}
      <section className="-mx-4 bg-gradient-to-br from-brand-600 via-orange-500 to-rose-500 px-4 py-7 text-center text-white shadow-lg sm:mx-0 sm:mt-4 sm:rounded-3xl sm:px-6 sm:py-12">
        <h1 className="mx-auto max-w-3xl text-[26px] font-extrabold leading-tight sm:text-5xl">
          Every seller. One AI that knows the whole souq.
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-white/90 sm:mt-3 sm:text-base">
          Shop across many sellers like a big marketplace — or just tell the AI what you want and it finds,
          compares and carts it for you. Cash on Delivery available.
        </p>
        <AiHero />
        <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-x-3 gap-y-1.5 text-left text-[13px] font-medium text-white/95 sm:mt-6 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-1 sm:text-sm">
          <span>💵 Cash on Delivery</span>
          <span>⚡ Instant digital delivery</span>
          <span>🛡️ Buyer protection</span>
          <span>🏪 Sell with 10% commission</span>
        </div>
      </section>

      {/* Categories */}
      <section className="mt-6 sm:mt-8">
        <h2 className="mb-3 text-lg font-extrabold sm:text-xl">Shop by category</h2>
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="flex w-[104px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl bg-white px-2 py-4 text-center shadow-sm ring-1 ring-black/5 transition hover:shadow-md active:scale-[0.98] sm:w-auto sm:p-5"
            >
              <div className="text-3xl sm:text-4xl">{c.emoji}</div>
              <p className="mt-2 text-[13px] font-bold leading-tight sm:text-base">{c.name}</p>
              <p className="mt-1 line-clamp-2 hidden text-xs text-neutral-500 sm:block">{c.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash deals */}
      <section className="mt-7 sm:mt-10">
        <div className="mb-3 flex flex-wrap items-center gap-2 sm:gap-3">
          <h2 className="text-lg font-extrabold sm:text-xl">⚡ Flash Deals</h2>
          <Countdown />
          <Link
            href="/search?sort=discount"
            className="ml-auto text-sm font-semibold text-brand-700 hover:underline"
          >
            See all deals →
          </Link>
        </div>
        <ProductRow products={deals} />
      </section>

      {/* Recommended */}
      <section className="mt-7 sm:mt-10">
        <div className="mb-3 flex items-center gap-3">
          <h2 className="text-lg font-extrabold sm:text-xl">✨ Recommended for you</h2>
          <span className="hidden text-sm text-neutral-500 sm:inline">
            AI picks from best sellers across all shops
          </span>
        </div>
        <ProductGrid products={recommended} />
      </section>

      {/* Shops */}
      <section className="mt-7 sm:mt-10">
        <h2 className="mb-3 text-lg font-extrabold sm:text-xl">🏪 Top sellers</h2>
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {shops.map((shop) => (
            <Link
              key={shop.id}
              href={`/shop/${shop.slug}`}
              className="w-[72%] max-w-[280px] shrink-0 snap-start rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:shadow-md sm:w-auto sm:max-w-none sm:p-5"
            >
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
                style={{ backgroundColor: shop.brandColor }}
              >
                {shop.name.charAt(0)}
              </div>
              <p className="mt-3 font-bold">{shop.name}</p>
              <Stars rating={shop.rating} count={shop.reviewsCount} />
              <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{shop.tagline}</p>
              <p className="mt-2 text-xs font-medium text-neutral-500">
                {shop.salesCount.toLocaleString()} sales
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sell CTA */}
      <section className="mt-8 rounded-3xl bg-neutral-900 px-4 py-8 text-center text-white sm:mt-12 sm:px-6 sm:py-10">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Sell on Souqly — AI writes your listings</h2>
        <p className="mx-auto mt-2 max-w-xl text-neutral-300">
          Open a shop in minutes. The AI listing assistant turns keywords into titles, descriptions and tags.
          You keep the sale minus a flat 10% commission. COD orders included.
        </p>
        <Link
          href="/sell"
          className="mt-5 inline-flex min-h-[48px] items-center rounded-full bg-brand-600 px-7 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Open your shop
        </Link>
      </section>
    </div>
  );
}
