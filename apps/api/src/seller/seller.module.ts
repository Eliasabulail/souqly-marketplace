import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { randomUUID } from "crypto";
import {
  CouponInputSchema,
  SubOrderStatusBodySchema,
  CreateShopSchema,
  ListingAssistInputSchema,
  ProductInputSchema,
  UpdateShopSchema,
  type AuthUser,
  type Coupon,
  type EarningsInfo,
  type Product,
  type SellerStats,
  type Shop,
  type SubOrderStatus,
} from "@ai-store/shared";
import { CurrentUser, requireRole } from "../auth/auth.module";
import { ChatModule } from "../chat/chat.module";
import { AgentService } from "../chat/agent.service";
import { DataService } from "../data/data.service";
import { OrdersModule, OrdersService } from "../orders/orders.module";

/**
 * Seller center API. Every endpoint requires the seller role and shop
 * ownership — a seller can only see/edit their own products, sub-orders,
 * coupons and earnings.
 */
@Injectable()
export class SellerService {
  constructor(private readonly data: DataService) {}

  myShop(user: AuthUser): Shop {
    requireRole(user, "seller");
    const shop = this.data.shopForOwner(user.id);
    if (!shop) throw new NotFoundException("You don't have a shop yet. Create one to start selling.");
    return shop;
  }

  createShop(user: AuthUser, input: unknown): Shop {
    const parsed = CreateShopSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    if (this.data.shopForOwner(user.id)) throw new BadRequestException("You already have a shop.");
    if (this.data.shopBySlug(parsed.data.slug))
      throw new BadRequestException(`Shop URL "${parsed.data.slug}" is taken.`);
    const shop: Shop = {
      id: `shop-${randomUUID().slice(0, 8)}`,
      slug: parsed.data.slug,
      name: parsed.data.name,
      ownerId: user.id,
      tagline: parsed.data.tagline,
      brandColor: parsed.data.brandColor,
      rating: 0,
      reviewsCount: 0,
      salesCount: 0,
      // New shops start pending platform approval (admin approves in /platform).
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    this.data.shops.push(shop);
    this.data.addRole(user.id, "seller");
    return shop;
  }

  updateShop(user: AuthUser, input: unknown): Shop {
    const shop = this.myShop(user);
    const parsed = UpdateShopSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    if (parsed.data.slug && parsed.data.slug !== shop.slug && this.data.shopBySlug(parsed.data.slug)) {
      throw new BadRequestException(`Shop URL "${parsed.data.slug}" is taken.`);
    }
    Object.assign(shop, parsed.data);
    // keep denormalized product shop fields in sync
    for (const p of this.data.productsForShop(shop.id)) {
      p.shopSlug = shop.slug;
      p.shopName = shop.name;
    }
    return shop;
  }

  stats(user: AuthUser): SellerStats {
    const shop = this.myShop(user);
    const subs = this.data.subOrdersForShop(shop.id);
    const counted = subs.filter(
      (s) =>
        !["pending_payment", "pending_confirmation", "cancelled", "refused", "refunded"].includes(s.status),
    );
    return {
      shop,
      salesCents: counted.reduce((sum, s) => sum + s.subtotalCents - s.discountCents, 0),
      earningsCents: counted.reduce((sum, s) => sum + s.sellerEarningsCents, 0),
      commissionCents: counted.reduce((sum, s) => sum + s.commissionCents, 0),
      ordersCount: subs.length,
      pendingOrders: subs.filter((s) => ["pending_confirmation", "confirmed", "paid"].includes(s.status))
        .length,
      productsCount: this.data.productsForShop(shop.id).length,
      recentSubOrders: subs.slice(0, 8),
      topProducts: this.data
        .productsForShop(shop.id)
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 5),
      commissionRate: this.data.commissionRate,
    };
  }

  /* products */
  products(user: AuthUser): Product[] {
    const shop = this.myShop(user);
    return this.data.productsForShop(shop.id).sort((a, b) => b.soldCount - a.soldCount);
  }

  private ownProduct(user: AuthUser, productId: string): Product {
    const shop = this.myShop(user);
    const product = this.data.productBySlugOrId(productId);
    if (!product) throw new NotFoundException(`Product not found: ${productId}`);
    if (product.shopId !== shop.id)
      throw new ForbiddenException("This product belongs to another seller's shop.");
    return product;
  }

  createProduct(user: AuthUser, input: unknown): Product {
    const shop = this.myShop(user);
    const parsed = ProductInputSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    if (!this.data.categories.some((c) => c.slug === parsed.data.categorySlug)) {
      throw new BadRequestException(`Unknown category: ${parsed.data.categorySlug}`);
    }
    const baseSlug =
      parsed.data.slug ??
      parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 80);
    let slug = baseSlug || `product-${randomUUID().slice(0, 6)}`;
    if (this.data.productBySlugOrId(slug)) slug = `${slug}-${randomUUID().slice(0, 4)}`;
    const product: Product = {
      id: `p-${randomUUID().slice(0, 8)}`,
      shopId: shop.id,
      shopSlug: shop.slug,
      shopName: shop.name,
      slug,
      title: parsed.data.title,
      description: parsed.data.description,
      categorySlug: parsed.data.categorySlug,
      priceCents: parsed.data.priceCents,
      compareAtCents: parsed.data.compareAtCents,
      currency: "USD",
      stock: parsed.data.stock,
      soldCount: 0,
      rating: 0,
      reviewsCount: 0,
      gradient: parsed.data.gradient,
      emoji: parsed.data.emoji,
      imageUrl: parsed.data.imageUrl,
      images: parsed.data.images,
      deliveryDays: parsed.data.isDigital ? 0 : parsed.data.deliveryDays,
      isDigital: parsed.data.isDigital,
      freeShipping: parsed.data.freeShipping,
      shippingCents: parsed.data.isDigital ? 0 : parsed.data.shippingCents,
      attributes: parsed.data.attributes,
      personalizationFields: parsed.data.personalizationFields,
      tags: parsed.data.tags,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    this.data.products.push(product);
    return product;
  }

  updateProduct(user: AuthUser, productId: string, input: unknown): Product {
    const product = this.ownProduct(user, productId);
    const parsed = ProductInputSchema.partial().safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    if (parsed.data.categorySlug && !this.data.categories.some((c) => c.slug === parsed.data.categorySlug)) {
      throw new BadRequestException(`Unknown category: ${parsed.data.categorySlug}`);
    }
    const { slug: _slug, ...rest } = parsed.data;
    Object.assign(product, rest);
    if (product.isDigital) {
      product.deliveryDays = 0;
      product.shippingCents = 0;
    }
    return product;
  }

  deleteProduct(user: AuthUser, productId: string) {
    const product = this.ownProduct(user, productId);
    this.data.products = this.data.products.filter((p) => p.id !== product.id);
    return { deleted: true, productId: product.id };
  }

  /* sub-orders */
  subOrders(user: AuthUser) {
    const shop = this.myShop(user);
    return this.data.subOrdersForShop(shop.id).map((sub) => {
      const order = this.data.orderById(sub.orderId)!;
      return { ...sub, buyerEmail: order.email, codDetails: order.codDetails };
    });
  }

  /* coupons */
  coupons(user: AuthUser): Coupon[] {
    const shop = this.myShop(user);
    return this.data.coupons.filter((c) => c.shopId === shop.id);
  }
  createCoupon(user: AuthUser, input: unknown): Coupon {
    const shop = this.myShop(user);
    const parsed = CouponInputSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const code = parsed.data.code.toUpperCase();
    if (this.data.coupons.some((c) => c.code.toUpperCase() === code))
      throw new BadRequestException(`Coupon code ${code} already exists.`);
    const coupon: Coupon = {
      id: `cpn-${randomUUID().slice(0, 8)}`,
      shopId: shop.id,
      shopName: shop.name,
      code,
      percentOff: parsed.data.percentOff,
      description: parsed.data.description,
      active: true,
      expiresAt: null,
      createdAt: new Date().toISOString(),
    };
    this.data.coupons.push(coupon);
    return coupon;
  }
  deleteCoupon(user: AuthUser, couponId: string) {
    const shop = this.myShop(user);
    const coupon = this.data.coupons.find((c) => c.id === couponId);
    if (!coupon) throw new NotFoundException("Coupon not found.");
    if (coupon.shopId !== shop.id) throw new ForbiddenException("This coupon belongs to another shop.");
    this.data.coupons = this.data.coupons.filter((c) => c.id !== couponId);
    return { deleted: true, couponId };
  }

  /* earnings & payouts — manual in phase 1, never faked */
  earnings(user: AuthUser): EarningsInfo {
    const shop = this.myShop(user);
    const subs = this.data.subOrdersForShop(shop.id);
    const released = subs.filter((s) => ["delivered", "completed", "delivered_paid"].includes(s.status));
    const pending = subs.filter((s) => ["paid", "shipped", "confirmed"].includes(s.status));
    const payouts = this.data.payouts
      .filter((p) => p.shopId === shop.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const paidOut = payouts
      .filter((p) => p.status === "paid" || p.status === "manual")
      .reduce((sum, p) => sum + p.amountCents, 0);
    const totalEarnings = [...released, ...pending].reduce((sum, s) => sum + s.sellerEarningsCents, 0);
    return {
      shop,
      balanceCents: released.reduce((sum, s) => sum + s.sellerEarningsCents, 0) - paidOut,
      pendingCents: pending.reduce((sum, s) => sum + s.sellerEarningsCents, 0),
      totalEarningsCents: totalEarnings,
      totalCommissionCents: [...released, ...pending].reduce((sum, s) => sum + s.commissionCents, 0),
      commissionRate: this.data.commissionRate,
      payouts,
      payoutMethodNote:
        "Phase 1 payouts are manual: the platform collects payment (or you collect COD cash), deducts commission, and pays your balance by bank transfer on request. COD earnings are credited only after you mark the parcel delivered & paid. Automatic split payouts need Stripe Connect/PayPal, which do not serve Palestine.",
    };
  }

  requestPayout(user: AuthUser) {
    const info = this.earnings(user);
    // Pending requests are not deducted from balanceCents, so without this
    // guard a seller could stack duplicate full-balance payout requests.
    if (info.payouts.some((p) => p.status === "pending"))
      throw new BadRequestException(
        "A payout request is already pending for this shop. Wait for it to be paid first.",
      );
    if (info.balanceCents <= 0) throw new BadRequestException("No available balance to pay out yet.");
    const payout = {
      id: `payout-${randomUUID().slice(0, 8)}`,
      shopId: info.shop.id,
      amountCents: info.balanceCents,
      status: "pending" as const,
      note: "Payout requested by seller — platform pays manually (phase 1).",
      createdAt: new Date().toISOString(),
    };
    this.data.payouts.push(payout);
    return payout;
  }
}

@Controller("seller")
export class SellerController {
  constructor(
    private readonly seller: SellerService,
    private readonly orders: OrdersService,
    private readonly agent: AgentService,
    private readonly data: DataService,
  ) {}

  @Get("shop") shop(@CurrentUser() user: AuthUser) {
    return this.seller.myShop(user);
  }
  @Post("shop") createShop(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.seller.createShop(user, body);
  }
  @Patch("shop") updateShop(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.seller.updateShop(user, body);
  }

  @Get("dashboard") dashboard(@CurrentUser() user: AuthUser) {
    return this.seller.stats(user);
  }

  @Get("products") products(@CurrentUser() user: AuthUser) {
    return this.seller.products(user);
  }
  @Post("products") createProduct(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.seller.createProduct(user, body);
  }
  @Patch("products/:id") updateProduct(
    @CurrentUser() user: AuthUser,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.seller.updateProduct(user, id, body);
  }
  @Delete("products/:id") deleteProduct(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.seller.deleteProduct(user, id);
  }

  /** AI listing assistant: keywords -> title/description/tags. */
  @Post("ai/listing-assist")
  listingAssist(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    requireRole(user, "seller");
    const parsed = ListingAssistInputSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return this.agent.listingAssist(parsed.data);
  }

  @Get("orders") ordersList(@CurrentUser() user: AuthUser) {
    return this.seller.subOrders(user);
  }

  /** Seller advances a sub-order: confirm (COD), ship, deliver,
   *  delivered_paid (COD cash collected), refused, cancel. */
  @Patch("orders/:subId/status")
  setStatus(@CurrentUser() user: AuthUser, @Param("subId") subId: string, @Body() body: unknown) {
    const shop = this.seller.myShop(user);
    const found = this.data.subOrderById(subId);
    if (!found) throw new NotFoundException(`Sub-order not found: ${subId}`);
    if (found.sub.shopId !== shop.id)
      throw new ForbiddenException("This order belongs to another seller's shop.");
    const parsed = SubOrderStatusBodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const sellerAllowed: SubOrderStatus[] = [
      "confirmed",
      "shipped",
      "delivered",
      "delivered_paid",
      "refused",
      "cancelled",
    ];
    if (!sellerAllowed.includes(parsed.data.status))
      throw new BadRequestException(`Sellers cannot set status ${parsed.data.status}.`);
    return this.orders.transition(subId, parsed.data.status, parsed.data.trackingNote);
  }

  @Get("coupons") coupons(@CurrentUser() user: AuthUser) {
    return this.seller.coupons(user);
  }
  @Post("coupons") createCoupon(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.seller.createCoupon(user, body);
  }
  @Delete("coupons/:id") deleteCoupon(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.seller.deleteCoupon(user, id);
  }

  @Get("earnings") earnings(@CurrentUser() user: AuthUser) {
    return this.seller.earnings(user);
  }
  @Post("payouts/request") requestPayout(@CurrentUser() user: AuthUser) {
    return this.seller.requestPayout(user);
  }
}

@Module({
  imports: [ChatModule, OrdersModule],
  controllers: [SellerController],
  providers: [SellerService],
})
export class SellerModule {}
