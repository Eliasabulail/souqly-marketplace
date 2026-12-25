import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Module,
  Param,
  Post,
} from "@nestjs/common";
import { randomUUID } from "crypto";
import {
  DisputeInputSchema,
  ReviewInputSchema,
  type AuthUser,
  type Dispute,
  type Review,
} from "@ai-store/shared";
import { CurrentUser } from "../auth/auth.module";
import { CatalogModule } from "../catalog/catalog.module";
import { CatalogService } from "../catalog/catalog.service";
import { ChatModule } from "../chat/chat.module";
import { AgentService } from "../chat/agent.service";
import { DataService } from "../data/data.service";

/** Buyer account: wishlist, reviews, disputes. */
@Controller("account")
export class AccountController {
  constructor(
    private readonly data: DataService,
    private readonly catalog: CatalogService,
    private readonly agent: AgentService,
  ) {}

  /* wishlist */
  @Get("wishlist")
  wishlist(@CurrentUser() user: AuthUser) {
    const ids = this.data.wishlist.filter((w) => w.userId === user.id).map((w) => w.productId);
    return this.data.visibleProducts().filter((p) => ids.includes(p.id));
  }
  @Post("wishlist/:productId")
  addWishlist(@CurrentUser() user: AuthUser, @Param("productId") productId: string) {
    const product = this.catalog.product(productId);
    if (!this.data.wishlist.some((w) => w.userId === user.id && w.productId === product.id)) {
      this.data.wishlist.push({ userId: user.id, productId: product.id });
    }
    return { added: true, productId: product.id };
  }
  @Delete("wishlist/:productId")
  removeWishlist(@CurrentUser() user: AuthUser, @Param("productId") productId: string) {
    this.data.wishlist = this.data.wishlist.filter(
      (w) => !(w.userId === user.id && w.productId === productId),
    );
    return { removed: true, productId };
  }

  /* reviews */
  @Get("reviews")
  myReviews(@CurrentUser() user: AuthUser) {
    return this.data.reviews
      .filter((r) => r.userId === user.id)
      .map((r) => ({ ...r, productTitle: this.data.productBySlugOrId(r.productId)?.title ?? r.productId }));
  }
  @Post("reviews")
  createReview(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    const parsed = ReviewInputSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const product = this.catalog.product(parsed.data.productId);
    if (this.data.reviews.some((r) => r.userId === user.id && r.productId === product.id))
      throw new BadRequestException("You have already reviewed this product.");
    // Verified means a delivered sub-order contained the product — a
    // pending or cancelled order must not mint a verified badge.
    const verified = this.data
      .ordersForBuyer(user.id)
      .some((o) =>
        o.subOrders.some(
          (s) =>
            ["delivered", "completed", "delivered_paid"].includes(s.status) &&
            s.items.some((i) => i.productId === product.id),
        ),
      );
    const review: Review = {
      id: `rev-${randomUUID().slice(0, 8)}`,
      productId: product.id,
      userId: user.id,
      authorName: user.displayName,
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      verified,
      createdAt: new Date().toISOString(),
    };
    this.data.reviews.push(review);
    // Keep the product aggregate honest (incremental mean).
    product.reviewsCount += 1;
    product.rating =
      Math.round(
        ((product.rating * (product.reviewsCount - 1) + review.rating) / product.reviewsCount) * 10,
      ) / 10;
    return review;
  }

  /* disputes */
  @Get("disputes")
  myDisputes(@CurrentUser() user: AuthUser) {
    return this.data.disputes
      .filter((d) => d.buyerId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  @Post("disputes")
  createDispute(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    const parsed = DisputeInputSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const found = this.data.subOrderById(parsed.data.subOrderId);
    if (!found) throw new BadRequestException("Sub-order not found.");
    if (found.order.buyerId !== user.id) throw new ForbiddenException("This order belongs to another buyer.");
    if (
      this.data.disputes.some(
        (d) => d.subOrderId === found.sub.id && d.buyerId === user.id && d.status === "open",
      )
    )
      throw new BadRequestException("A dispute is already open for this sub-order.");
    const dispute: Dispute = {
      id: `dispute-${randomUUID().slice(0, 8)}`,
      orderId: found.order.id,
      subOrderId: found.sub.id,
      buyerId: user.id,
      shopId: found.sub.shopId,
      shopName: found.sub.shopName,
      reason: parsed.data.reason,
      description: parsed.data.description,
      status: "open",
      aiSummary: this.agent.disputeSummary(parsed.data.reason, parsed.data.description, found.sub.shopName),
      resolutionNote: "",
      createdAt: new Date().toISOString(),
    };
    this.data.disputes.push(dispute);
    return dispute;
  }
}

@Module({
  imports: [CatalogModule, ChatModule],
  controllers: [AccountController],
})
export class AccountModule {}
