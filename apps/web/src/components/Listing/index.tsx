"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton";
import type { ProductQuery } from "@/lib/models/catalog";
import { styles } from "./Listing.styles";
import { useListing } from "./useListing";

export function Listing({ initial }: { initial: ProductQuery }) {
  const {
    sort,
    setSort,
    maxPrice,
    setMaxPrice,
    minRating,
    setMinRating,
    freeShipping,
    setFreeShipping,
    type,
    setType,
    shop,
    setShop,
    filtersOpen,
    onToggleFilters,
    sorts,
    ratingOptions,
    typeOptions,
    shops,
    products,
    productCount,
    isLoading,
    isError,
  } = useListing(initial);
  return (
    <div className={styles.root}>
      <button
        type="button"
        onClick={onToggleFilters}
        aria-expanded={filtersOpen}
        className={styles.filtersToggle}
      >
        <span>🎛️ Filters & sort</span>
        <span aria-hidden>{filtersOpen ? "▲" : "▼"}</span>
      </button>
      <aside className={`${filtersOpen ? styles.filtersOpen : styles.filtersClosed} ${styles.filtersPanel}`}>
        <div>
          <p className={styles.filterTitle}>Sort by</p>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={styles.filterInput}>
            {sorts.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className={styles.filterTitle}>Max price (USD)</p>
          <input
            type="number"
            min={1}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="No limit"
            className={styles.filterInput}
          />
        </div>
        <div>
          <p className={styles.filterTitle}>Rating</p>
          <div className={styles.ratingOptions}>
            {ratingOptions.map((r) => (
              <button
                key={r.value}
                onClick={() => setMinRating(r.value)}
                className={`${styles.ratingButton} ${minRating === r.value ? styles.ratingButtonActive : styles.ratingButtonInactive}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className={styles.filterTitle}>Product type</p>
          <div className={styles.typeOptions}>
            {typeOptions.map((t) => (
              <label key={t.value} className={styles.typeOption}>
                <input
                  type="radio"
                  name="type"
                  className={styles.radioInput}
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                />
                {t.label}
              </label>
            ))}
          </div>
        </div>
        <label className={styles.freeShippingOption}>
          <input
            type="checkbox"
            className={styles.radioInput}
            checked={freeShipping}
            onChange={(e) => setFreeShipping(e.target.checked)}
          />
          Free shipping only
        </label>
        <div>
          <p className={styles.filterTitle}>Seller</p>
          <select value={shop} onChange={(e) => setShop(e.target.value)} className={styles.filterInput}>
            <option value="">All sellers</option>
            {shops.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <Link href="/chat" className={styles.askAiLink}>
          ✨ Ask AI instead
        </Link>
      </aside>

      <section>
        {isLoading && <ProductGridSkeleton />}
        {isError && (
          <p className={styles.errorText}>Could not load products. Is the API running on port 3001?</p>
        )}
        {products && (
          <>
            <p className={styles.resultCount}>{productCount} product(s)</p>
            <ProductGrid products={products} />
          </>
        )}
      </section>
    </div>
  );
}
