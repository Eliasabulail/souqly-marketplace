import { BadRequestException, Controller, Get, Param, Query } from "@nestjs/common";
import { PaginationQuerySchema, ProductSearchQuerySchema } from "@ai-store/shared";
import { Public } from "../auth/auth.module";
import { CatalogService } from "./catalog.service";

/** Public marketplace catalog across all sellers. Thin controller:
 *  validate input with shared Zod DTOs, delegate to the service. */
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get("categories")
  categories() {
    return this.catalog.categories();
  }

  @Public()
  @Get("categories/:slug")
  category(@Param("slug") slug: string) {
    return this.catalog.category(slug);
  }

  @Public()
  @Get("shops")
  shops() {
    return this.catalog.shops();
  }

  @Public()
  @Get("shops/:slug")
  shop(@Param("slug") slug: string) {
    return this.catalog.shop(slug);
  }

  @Public()
  @Get("products")
  products(@Query() query: Record<string, string>) {
    const parsed = ProductSearchQuerySchema.safeParse(query);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const q = parsed.data;
    return this.catalog.search({
      query: q.q,
      category: q.category,
      shopSlug: q.shop,
      minPriceCents: q.minPrice != null ? Math.round(q.minPrice * 100) : undefined,
      maxPriceCents: q.maxPrice != null ? Math.round(q.maxPrice * 100) : undefined,
      minRating: q.minRating,
      freeShipping: q.freeShipping ? true : undefined,
      digital: q.digital,
      sort: q.sort,
      limit: q.limit,
      offset: q.offset,
    });
  }

  @Public()
  @Get("products/:slug")
  product(@Param("slug") slug: string) {
    return this.catalog.productDetail(slug);
  }

  @Public()
  @Get("deals")
  deals(@Query() query: Record<string, string>) {
    const parsed = PaginationQuerySchema.partial().safeParse(query);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return this.catalog.deals(parsed.data.limit ?? 12);
  }

  @Public()
  @Get("recommendations")
  recommendations(@Query() query: Record<string, string>) {
    const parsed = PaginationQuerySchema.partial()
      .extend({ category: ProductSearchQuerySchema.shape.category })
      .safeParse(query);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return this.catalog.recommendations(parsed.data.category, parsed.data.limit ?? 12);
  }
}
