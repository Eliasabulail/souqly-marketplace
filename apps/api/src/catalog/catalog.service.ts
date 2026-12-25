import { Injectable, NotFoundException } from "@nestjs/common";
import type { Category, Product, Review, Shop } from "@ai-store/shared";
import { DataService } from "../data/data.service";

export interface SearchOptions {
  query?: string;
  category?: string;
  shopSlug?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  minRating?: number;
  freeShipping?: boolean;
  digital?: boolean;
  sort?: "relevance" | "price-asc" | "price-desc" | "rating" | "sold" | "discount";
  limit?: number;
  offset?: number;
}

/**
 * Marketplace catalog across ALL sellers. Keyword-scored search in demo
 * mode; the Drizzle schema carries a pgvector embedding column so semantic
 * search drops in when DATABASE_URL + an embeddings provider are configured.
 */
@Injectable()
export class CatalogService {
  constructor(private readonly data: DataService) {}

  categories(): Category[] {
    return this.data.categories;
  }
  category(slug: string): Category {
    const c = this.data.categories.find((x) => x.slug === slug);
    if (!c) throw new NotFoundException(`Category not found: ${slug}`);
    return c;
  }

  shops(): Shop[] {
    return this.data.shops.filter((s) => s.status === "active");
  }
  shop(slug: string): Shop & { productsCount: number } {
    const shop = this.data.shopBySlug(slug);
    // Pending shops are unapproved and suspended shops are removed:
    // neither is publicly visible.
    if (!shop || shop.status !== "active") throw new NotFoundException(`Shop not found: ${slug}`);
    return {
      ...shop,
      productsCount: this.data.productsForShop(shop.id).filter((p) => p.status === "active").length,
    };
  }

  search(opts: SearchOptions = {}): Product[] {
    let pool = this.data.visibleProducts();
    if (opts.category) pool = pool.filter((p) => p.categorySlug === opts.category);
    if (opts.shopSlug) pool = pool.filter((p) => p.shopSlug === opts.shopSlug);
    if (opts.minPriceCents != null) pool = pool.filter((p) => p.priceCents >= opts.minPriceCents!);
    if (opts.maxPriceCents != null) pool = pool.filter((p) => p.priceCents <= opts.maxPriceCents!);
    if (opts.minRating != null) pool = pool.filter((p) => p.rating >= opts.minRating!);
    if (opts.freeShipping) pool = pool.filter((p) => p.freeShipping);
    if (opts.digital != null) pool = pool.filter((p) => p.isDigital === opts.digital);

    const q = (opts.query ?? "").toLowerCase().trim();
    let scored: Array<{ p: Product; score: number }>;
    if (!q) {
      scored = pool.map((p) => ({ p, score: p.soldCount }));
    } else {
      const split = q.split(/\s+/).filter((w) => w.length > 2);
      // Short queries ("tv", "4k") still search instead of scoring noise.
      const words = split.length ? split : [q];
      scored = pool
        .map((p) => {
          const haystack = [p.title, p.description, p.categorySlug, p.shopName, ...p.tags]
            .join(" ")
            .toLowerCase();
          let score = 0;
          for (const w of words) if (haystack.includes(w)) score += 2;
          if (haystack.includes(q)) score += 5;
          // gentle popularity/rating boost so ties break toward proven products
          score += Math.min(2, p.soldCount / 20000) + (p.rating - 4);
          return { p, score };
        })
        .filter((s) => s.score > 1);
    }

    const sort = opts.sort ?? "relevance";
    scored.sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.p.priceCents - b.p.priceCents;
        case "price-desc":
          return b.p.priceCents - a.p.priceCents;
        case "rating":
          return b.p.rating - a.p.rating || b.p.reviewsCount - a.p.reviewsCount;
        case "sold":
          return b.p.soldCount - a.p.soldCount;
        case "discount": {
          const d = (p: Product) => (p.compareAtCents ? 1 - p.priceCents / p.compareAtCents : 0);
          return d(b.p) - d(a.p);
        }
        default:
          return b.score - a.score;
      }
    });
    const limit = Math.min(Math.max(opts.limit ?? 60, 1), 100);
    const offset = Math.max(opts.offset ?? 0, 0);
    return scored.slice(offset, offset + limit).map((s) => s.p);
  }

  product(slugOrId: string): Product {
    const p = this.data.visibleProducts().find((x) => x.slug === slugOrId || x.id === slugOrId);
    if (!p) throw new NotFoundException(`Product not found: ${slugOrId}`);
    return p;
  }

  productDetail(slugOrId: string) {
    const product = this.product(slugOrId);
    const shop = this.data.shopById(product.shopId)!;
    const reviews: Review[] = this.data.reviews
      .filter((r) => r.productId === product.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const related = this.data
      .visibleProducts()
      .filter(
        (p) =>
          p.id !== product.id && (p.categorySlug === product.categorySlug || p.shopId === product.shopId),
      )
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 8);
    return { product, shop, reviews, related };
  }

  /** Flash deals: biggest discounts first. */
  deals(limit = 12): Product[] {
    return this.search({ sort: "discount", limit: 100 })
      .filter((p) => p.compareAtCents && p.compareAtCents > p.priceCents)
      .slice(0, limit);
  }

  /** Recommendations: best sellers, optionally biased by a category the buyer viewed. */
  recommendations(category?: string, limit = 12): Product[] {
    const pool = this.search({ sort: "sold", limit: 100 });
    if (!category) return pool.slice(0, limit);
    const inCat = pool.filter((p) => p.categorySlug === category);
    const rest = pool.filter((p) => p.categorySlug !== category);
    return [...inCat, ...rest].slice(0, limit);
  }
}
