import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Module,
  NotFoundException,
  Param,
  Patch,
} from "@nestjs/common";
import {
  PlatformSettingsBodySchema,
  ProductStatusBodySchema,
  ResolveDisputeBodySchema,
  ShopStatusBodySchema,
  type AdminShopSummary,
  type AuthUser,
  type PlatformStats,
} from "@ai-store/shared";
import { CurrentUser, requireRole } from "../auth/auth.module";
import { DataService } from "../data/data.service";

/** Platform admin: marketplace stats, seller approval/suspension, product
 *  moderation, orders, disputes, commission + COD fee settings. */
@Controller("platform")
export class PlatformController {
  constructor(private readonly data: DataService) {}

  private admin(user: AuthUser) {
    requireRole(user, "admin");
  }

  @Get("stats")
  stats(@CurrentUser() user: AuthUser): PlatformStats {
    this.admin(user);
    const subs = this.data.orders.flatMap((o) => o.subOrders);
    const counted = subs.filter(
      (s) =>
        !["pending_payment", "pending_confirmation", "cancelled", "refused", "refunded"].includes(s.status),
    );
    return {
      gmvCents: counted.reduce((sum, s) => sum + s.subtotalCents - s.discountCents + s.shippingCents, 0),
      commissionCents: counted.reduce((sum, s) => sum + s.commissionCents, 0),
      ordersCount: this.data.orders.length,
      buyersCount: this.data.users.filter((u) => u.roles.includes("buyer")).length,
      sellersCount: this.data.users.filter((u) => u.roles.includes("seller")).length,
      shopsCount: this.data.shops.length,
      productsCount: this.data.products.length,
      openDisputes: this.data.disputes.filter((d) => d.status === "open").length,
      commissionRate: this.data.commissionRate,
      codFeeCents: this.data.codFeeCents,
    };
  }

  @Get("shops")
  shops(@CurrentUser() user: AuthUser): AdminShopSummary[] {
    this.admin(user);
    return this.data.shops.map((shop) => {
      const allSubs = this.data.subOrdersForShop(shop.id);
      const subs = allSubs.filter(
        (s) =>
          !["pending_payment", "pending_confirmation", "cancelled", "refused", "refunded"].includes(s.status),
      );
      return {
        ...shop,
        ownerEmail: this.data.userById(shop.ownerId)?.email ?? "unknown",
        productsCount: this.data.productsForShop(shop.id).length,
        ordersCount: allSubs.length,
        revenueCents: subs.reduce((sum, s) => sum + s.subtotalCents - s.discountCents, 0),
        commissionCents: subs.reduce((sum, s) => sum + s.commissionCents, 0),
      };
    });
  }

  /** Approve a pending shop, suspend, or reactivate. */
  @Patch("shops/:id/status")
  setShopStatus(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: unknown) {
    this.admin(user);
    const shop = this.data.shopById(id);
    if (!shop) throw new NotFoundException(`Shop not found: ${id}`);
    const parsed = ShopStatusBodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    shop.status = parsed.data.status;
    return shop;
  }

  @Get("products")
  products(@CurrentUser() user: AuthUser) {
    this.admin(user);
    return [...this.data.products].sort((a, b) => b.soldCount - a.soldCount);
  }

  /** Product moderation: hide or reactivate a listing. */
  @Patch("products/:id/status")
  setProductStatus(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: unknown) {
    this.admin(user);
    const product = this.data.productBySlugOrId(id);
    if (!product) throw new NotFoundException(`Product not found: ${id}`);
    const parsed = ProductStatusBodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    product.status = parsed.data.status;
    return product;
  }

  @Get("orders")
  orders(@CurrentUser() user: AuthUser) {
    this.admin(user);
    return [...this.data.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  @Get("disputes")
  disputes(@CurrentUser() user: AuthUser) {
    this.admin(user);
    return [...this.data.disputes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  @Patch("disputes/:id/resolve")
  resolveDispute(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: unknown) {
    this.admin(user);
    const dispute = this.data.disputes.find((d) => d.id === id);
    if (!dispute) throw new NotFoundException(`Dispute not found: ${id}`);
    if (dispute.status !== "open") throw new BadRequestException(`Dispute is already ${dispute.status}.`);
    const parsed = ResolveDisputeBodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    dispute.status = parsed.data.status;
    dispute.resolutionNote = parsed.data.resolutionNote ?? "";
    return dispute;
  }

  @Get("payouts")
  payouts(@CurrentUser() user: AuthUser) {
    this.admin(user);
    return this.data.payouts
      .map((p) => ({ ...p, shopName: this.data.shopById(p.shopId)?.name ?? p.shopId }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /** Mark a seller payout as manually paid (bank transfer done outside the app). */
  @Patch("payouts/:id/paid")
  payoutPaid(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    this.admin(user);
    const payout = this.data.payouts.find((p) => p.id === id);
    if (!payout) throw new NotFoundException(`Payout not found: ${id}`);
    if (payout.status !== "pending") throw new ForbiddenException("Only pending payouts can be marked paid.");
    payout.status = "manual";
    payout.note = "Paid manually by platform admin (bank transfer).";
    return payout;
  }

  /** Commission rate + COD fee settings. */
  @Patch("settings")
  settings(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    this.admin(user);
    const parsed = PlatformSettingsBodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    if (parsed.data.commissionRate != null) this.data.commissionRate = parsed.data.commissionRate;
    if (parsed.data.codFeeCents != null) this.data.codFeeCents = parsed.data.codFeeCents;
    return { commissionRate: this.data.commissionRate, codFeeCents: this.data.codFeeCents };
  }
}

@Module({ controllers: [PlatformController] })
export class PlatformModule {}
