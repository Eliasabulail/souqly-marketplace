import {
  discountPercent as sharedDiscountPercent,
  type Category,
  type Product,
  type Review,
  type Shop,
} from "@ai-store/shared";
import { formatCountLabel, formatDateLabel, formatMoney, formatMoneyLabel } from "./format";

export interface ProductQuery {
  q?: string;
  category?: string;
  shop?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  freeShipping?: boolean;
  digital?: boolean;
  sort?: string;
  limit?: number;
  offset?: number;
}

export type ProductView = Product & {
  priceLabel: string;
  compareAtLabel: string | null;
  shippingLabel: string;
  discountPercent: number | null;
  soldCountLabel: string;
};

export type ShopView = Shop & {
  salesCountLabel: string;
  sellerSinceYear: number;
};

export type ShopDetailView = ShopView & { productsCount: number };

export type CategoryView = Category;

export type ReviewView = Review & { createdAtLabel: string };

export interface ProductDetailView {
  product: ProductView;
  shop: ShopView;
  reviews: ReviewView[];
  related: ProductView[];
}

export function mapProduct(product: Product): ProductView {
  return {
    ...product,
    images: product.images ?? [],
    tags: product.tags ?? [],
    personalizationFields: product.personalizationFields ?? [],
    priceLabel: formatMoney(product.priceCents),
    compareAtLabel: formatMoneyLabel(product.compareAtCents),
    shippingLabel: formatMoney(product.shippingCents ?? 0),
    discountPercent: sharedDiscountPercent(product),
    soldCountLabel: formatCountLabel(product.soldCount ?? 0),
  };
}

export function mapShop(shop: Shop): ShopView {
  const created = new Date(shop.createdAt);
  return {
    ...shop,
    tagline: shop.tagline ?? "",
    salesCountLabel: formatCountLabel(shop.salesCount ?? 0),
    sellerSinceYear: Number.isNaN(created.getTime()) ? 0 : created.getFullYear(),
  };
}

export function mapShopDetail(shop: Shop & { productsCount: number }): ShopDetailView {
  return { ...mapShop(shop), productsCount: shop.productsCount ?? 0 };
}

export function mapCategory(category: Category): CategoryView {
  return { ...category, parentSlug: category.parentSlug ?? null };
}

export function mapReview(review: Review): ReviewView {
  return { ...review, createdAtLabel: formatDateLabel(review.createdAt) };
}

export function mapProductDetail(detail: {
  product: Product;
  shop: Shop;
  reviews: Review[];
  related: Product[];
}): ProductDetailView {
  return {
    product: mapProduct(detail.product),
    shop: mapShop(detail.shop),
    reviews: (detail.reviews ?? []).map(mapReview),
    related: (detail.related ?? []).map(mapProduct),
  };
}
