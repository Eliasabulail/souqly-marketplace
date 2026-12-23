import Link from "next/link";
import { discountPercent, formatPrice, type Product } from "@ai-store/shared";
import { AddToCartButton } from "./AddToCartButton";
import { Stars } from "./ui";

/**
 * Server Component card. Product imagery is currently a gradient + emoji
 * placeholder; when real uploads land, render next/image here with
 * width/height (or fill + sizes) to keep CLS at zero.
 */

export function ProductCard({ product }: { product: Product }) {
  const discount = discountPercent(product);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:shadow-md">
      <Link href={`/product/${product.slug}`} className="relative block" aria-label={product.title}>
        <div
          className={`flex aspect-square items-center justify-center bg-gradient-to-br sm:aspect-[4/3] ${product.gradient} p-4`}
        >
          <span className="text-5xl drop-shadow sm:text-6xl">{product.emoji}</span>
        </div>
        {discount && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {product.isDigital && (
          <span className="absolute right-2 top-2 rounded-full bg-neutral-900/85 px-2 py-0.5 text-xs font-semibold text-white">
            ⚡ Instant
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-2.5 sm:gap-1.5 sm:p-3.5">
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 min-h-[2.5em] text-[13px] font-medium leading-snug hover:underline sm:text-sm"
        >
          {product.title}
        </Link>
        <div className="flex flex-wrap items-center gap-x-1.5">
          <Stars rating={product.rating} />
          <span className="text-[11px] text-neutral-500 sm:text-xs">
            {product.soldCount.toLocaleString()} sold
          </span>
        </div>
        <p className="hidden text-xs text-neutral-500 sm:block">
          <Link href={`/shop/${product.shopSlug}`} className="font-medium text-brand-700 hover:underline">
            {product.shopName}
          </Link>
        </p>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-0.5">
          <span className="text-base font-extrabold text-brand-700 sm:text-lg">
            {formatPrice(product.priceCents)}
          </span>
          {product.compareAtCents && (
            <span className="text-xs text-neutral-400 line-through sm:text-sm">
              {formatPrice(product.compareAtCents)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {product.isDigital ? (
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              ⚡ Instant download
            </span>
          ) : (
            <>
              {product.freeShipping && (
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Free shipping
                </span>
              )}
              <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[11px] font-semibold text-sky-700">
                💵 COD
              </span>
              <span className="hidden rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-600 sm:inline">
                ~{product.deliveryDays} days
              </span>
            </>
          )}
        </div>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) {
    return (
      <p className="py-10 text-center text-neutral-500">
        No products match. Try the AI assistant — it searches every seller.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

/**
 * Flash-deals rail: horizontal snap-scroll cards on mobile (bleeding to the
 * screen edges), regular grid from md up.
 */
export function ProductRow({ products }: { products: Product[] }) {
  if (!products.length) {
    return <p className="py-10 text-center text-neutral-500">No deals right now — check back soon.</p>;
  }
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 xl:grid-cols-6">
      {products.map((p) => (
        <div key={p.id} className="w-[44%] max-w-[190px] shrink-0 snap-start md:w-auto md:max-w-none">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

/** Placeholder cards while a product grid loads — keeps layout stable. */
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-6"
      aria-hidden
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          <div className="skeleton aspect-square sm:aspect-[4/3]" />
          <div className="space-y-2 p-3">
            <div className="skeleton h-3.5 rounded" />
            <div className="skeleton h-3.5 w-2/3 rounded" />
            <div className="skeleton h-5 w-1/2 rounded" />
            <div className="skeleton h-10 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
