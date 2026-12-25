import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { catalogAdapter } from "@/lib/adapters/catalog.adapter";
import type { ProductQuery } from "@/lib/models/catalog";
import { queryKeys } from "@/lib/query-keys";
import { RATING_OPTIONS, SORTS, TYPE_OPTIONS } from "./Listing.constants";

/** Marketplace listing with filters: price, rating, seller, shipping, type. */
export function useListing(initial: ProductQuery) {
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

  return {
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
    onToggleFilters: () => setFiltersOpen((v) => !v),
    sorts: SORTS,
    ratingOptions: RATING_OPTIONS.map((r) => ({
      value: r,
      label: r === 0 ? "Any" : `${r}★ & up`,
    })),
    typeOptions: TYPE_OPTIONS,
    shops: shops.data ?? [],
    products: products.data,
    productCount: products.data?.length ?? 0,
    isLoading: products.isLoading,
    isError: products.isError,
  };
}
