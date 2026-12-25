import type { Category, Product, Review, Shop } from "@ai-store/shared";
import { httpGetCached } from "../http";
import {
  mapCategory,
  mapProduct,
  mapProductDetail,
  mapShop,
  mapShopDetail,
  type CategoryView,
  type ProductDetailView,
  type ProductQuery,
  type ProductView,
  type ShopDetailView,
  type ShopView,
} from "../models/catalog";

export type { ProductQuery };

export const catalogAdapter = {
  categories: async (): Promise<CategoryView[]> =>
    (await httpGetCached<Category[]>("/categories")).map(mapCategory),
  category: async (slug: string): Promise<CategoryView> =>
    mapCategory(await httpGetCached<Category>(`/categories/${encodeURIComponent(slug)}`)),
  shops: async (): Promise<ShopView[]> => (await httpGetCached<Shop[]>("/shops")).map(mapShop),
  shop: async (slug: string): Promise<ShopDetailView> =>
    mapShopDetail(
      await httpGetCached<Shop & { productsCount: number }>(`/shops/${encodeURIComponent(slug)}`),
    ),
  products: async (params: ProductQuery = {}): Promise<ProductView[]> => {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.category) qs.set("category", params.category);
    if (params.shop) qs.set("shop", params.shop);
    if (params.minPrice != null) qs.set("minPrice", String(params.minPrice));
    if (params.maxPrice != null) qs.set("maxPrice", String(params.maxPrice));
    if (params.minRating != null) qs.set("minRating", String(params.minRating));
    if (params.freeShipping) qs.set("freeShipping", "1");
    if (params.digital != null) qs.set("digital", params.digital ? "1" : "0");
    if (params.sort) qs.set("sort", params.sort);
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.offset) qs.set("offset", String(params.offset));
    const suffix = qs.toString() ? `?${qs}` : "";
    return (await httpGetCached<Product[]>(`/products${suffix}`)).map(mapProduct);
  },
  product: async (slug: string): Promise<ProductDetailView> =>
    mapProductDetail(
      await httpGetCached<{ product: Product; shop: Shop; reviews: Review[]; related: Product[] }>(
        `/products/${encodeURIComponent(slug)}`,
      ),
    ),
  deals: async (limit = 12): Promise<ProductView[]> =>
    (await httpGetCached<Product[]>(`/deals?limit=${limit}`)).map(mapProduct),
  recommendations: async (category?: string, limit = 12): Promise<ProductView[]> =>
    (
      await httpGetCached<Product[]>(
        `/recommendations?limit=${limit}${category ? `&category=${encodeURIComponent(category)}` : ""}`,
      )
    ).map(mapProduct),
};
