"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/ProductCard";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import type { ProductQuery } from "@/lib/models/catalog";
import { queryKeys } from "@/lib/query-keys";

const SORTS = [
  { value: "relevance", label: "Best match" },
  { value: "sold", label: "Most sold" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Highest rated" },
  { value: "discount", label: "Biggest discount" },
];

/** Marketplace listing with filters: price, rating, seller, shipping, type. */
export function Listing({ initial }: { initial: ProductQuery }) {
  const [sort, setSort] = useState(initial.sort ?? "relevance");
  const [maxPrice, setMaxPrice] = useState<string>(initial.maxPrice ? String(initial.maxPrice) : "");
  const [minRating, setMinRating] = useState<number>(initial.minRating ?? 0);
  const [freeShipping, setFreeShipping] = useState(Boolean(initial.freeShipping));
  const [type, setType] = useState<string>(
    initial.digital == null ? "all" : initial.digital ? "digital" : "physical",
  );
  const [shop, setShop] = useState(initial.shop ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const shops = useQuery({ queryKey: queryKeys.shops(), queryFn: () => catalogAdapter.shops() });
  const query: ProductQuery = {
    ...initial,
    sort,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    minRating: minRating || undefined,
    freeShipping: freeShipping || undefined,
    digital: type === "all" ? undefined : type === "digital",
    shop: shop || undefined,
    limit: 60,
  };
  const products = useQuery({
    queryKey: queryKeys.products(query),
    queryFn: () => catalogAdapter.products(query),
  });

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-[220px_1fr]">
      <button
        type="button"
        onClick={() => setFiltersOpen((v) => !v)}
        aria-expanded={filtersOpen}
        className="flex min-h-[48px] items-center justify-between rounded-2xl bg-white px-4 font-semibold shadow-sm ring-1 ring-black/5 lg:hidden"
      >
        <span>🎛️ Filters & sort</span>
        <span aria-hidden>{filtersOpen ? "▲" : "▼"}</span>
      </button>
      <aside
        className={`${filtersOpen ? "block" : "hidden"} space-y-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 lg:sticky lg:top-32 lg:block lg:self-start`}
      >
        <div>
          <p className="mb-2 text-sm font-bold">Sort by</p>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="min-h-[48px] w-full rounded-xl border border-neutral-300 bg-white px-3 text-base lg:min-h-0 lg:py-2 lg:text-sm"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold">Max price (USD)</p>
          <input
            type="number"
            min={1}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="No limit"
            className="min-h-[48px] w-full rounded-xl border border-neutral-300 bg-white px-3 text-base lg:min-h-0 lg:py-2 lg:text-sm"
          />
        </div>
        <div>
          <p className="mb-2 text-sm font-bold">Rating</p>
          <div className="flex flex-wrap gap-1.5">
            {[0, 4.5, 4.7, 4.9].map((r) => (
              <button
                key={r}
                onClick={() => setMinRating(r)}
                className={`flex min-h-[40px] items-center rounded-full px-3.5 text-xs font-semibold ring-1 lg:min-h-0 lg:px-3 lg:py-1 ${minRating === r ? "bg-brand-600 text-white ring-brand-600" : "ring-neutral-300 hover:bg-neutral-50"}`}
              >
                {r === 0 ? "Any" : `${r}★ & up`}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold">Product type</p>
          <div className="space-y-1.5 text-sm">
            {[
              { value: "all", label: "All products" },
              { value: "digital", label: "⚡ Digital (instant)" },
              { value: "physical", label: "📦 Physical (COD ok)" },
            ].map((t) => (
              <label
                key={t.value}
                className="flex min-h-[44px] cursor-pointer items-center gap-2.5 lg:min-h-0"
              >
                <input
                  type="radio"
                  name="type"
                  className="h-5 w-5 accent-brand-600"
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                />
                {t.label}
              </label>
            ))}
          </div>
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium lg:min-h-0">
          <input
            type="checkbox"
            className="h-5 w-5 accent-brand-600"
            checked={freeShipping}
            onChange={(e) => setFreeShipping(e.target.checked)}
          />
          Free shipping only
        </label>
        <div>
          <p className="mb-2 text-sm font-bold">Seller</p>
          <select
            value={shop}
            onChange={(e) => setShop(e.target.value)}
            className="min-h-[48px] w-full rounded-xl border border-neutral-300 bg-white px-3 text-base lg:min-h-0 lg:py-2 lg:text-sm"
          >
            <option value="">All sellers</option>
            {(shops.data ?? []).map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <Link
          href="/chat"
          className="flex min-h-[48px] items-center justify-center rounded-xl bg-neutral-900 text-center text-sm font-semibold text-white hover:bg-neutral-700 lg:min-h-0 lg:py-2.5"
        >
          ✨ Ask AI instead
        </Link>
      </aside>

      <section>
        {products.isLoading && <ProductGridSkeleton />}
        {products.isError && (
          <p className="py-10 text-center text-red-600">
            Could not load products. Is the API running on port 3001?
          </p>
        )}
        {products.data && (
          <>
            <p className="mb-3 text-sm text-neutral-500">{products.data.length} product(s)</p>
            <ProductGrid products={products.data} />
          </>
        )}
      </section>
    </div>
  );
}
