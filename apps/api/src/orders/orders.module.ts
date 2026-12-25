import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { randomUUID } from "crypto";
import {
  CreateOrderSchema,
  OrderIdBodySchema,
  type AuthUser,
  type Order,
  type PaymentMethod,
  type PaymentMethodsInfo,
  type Product,
  type SubOrder,
  type SubOrderStatus,
} from "@ai-store/shared";
import { CatalogModule } from "../catalog/catalog.module";
import { CatalogService } from "../catalog/catalog.service";
import { CurrentUser, Public } from "../auth/auth.module";
import { DataService } from "../data/data.service";
import { env, features } from "../config/env";

/**
 * Orders + payments.
 * Money flow (phase 1): the platform collects payment, deducts commission,
 * and seller payouts are MANUAL (recorded in the payouts ledger) because
 * marketplace split-payment rails (Stripe Connect / PayPal) do not serve
 * Palestine. Nothing here fakes a payment or a payout.
 *
 * Payment methods:
 * - Paddle: digital products only (merchant of record; no physical goods).
 * - Stripe: any product, env-gated. Stripe accounts are NOT available to
 *   Palestine-based businesses — activates only with a supported-country
 *   account/entity.
 * - COD: cash on delivery, physical products only. Buyer gives
 *   name/phone/address; seller confirms → ships → collects cash
 *   (delivered_paid). Seller earnings credited only after delivered_paid.
 */
@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);
  constructor(
    private readonly catalog: CatalogService,
    private readonly data: DataService,
  ) {}

  get paddleConfigured() {
    return Boolean(env.PADDLE_API_KEY);
  }
  get stripeConfigured() {
    return Boolean(env.STRIPE_SECRET_KEY);
  }

  paymentMethods(): PaymentMethodsInfo {
    return {
      paddle: {
        configured: this.paddleConfigured,
        note: this.paddleConfigured
          ? "Card payment via Paddle (digital products only)."
          : "Paddle not configured (set PADDLE_API_KEY). Digital products only — Paddle does not cover physical goods.",
      },
      stripe: {
        configured: this.stripeConfigured,
        note: this.stripeConfigured
          ? "Card payment via Stripe."
          : "Stripe not configured (set STRIPE_SECRET_KEY). Note: Stripe accounts are not available to Palestine-based businesses; this needs a supported-country account/entity.",
      },
      cod: {
        enabled: true,
        feeCents: this.data.codFeeCents,
        note: "Pay cash when your parcel arrives. Physical products, delivery area only.",
      },
    };
  }

  /** Which methods are valid for a cart. Used by checkout UI + enforced here. */
  validMethods(products: Product[]): PaymentMethod[] {
    const hasDigital = products.some((p) => p.isDigital);
    const hasPhysical = products.some((p) => !p.isDigital);
    const methods: PaymentMethod[] = [];
    if (hasDigital && !hasPhysical) methods.push("paddle");
    methods.push("stripe");
    if (hasPhysical && !hasDigital) methods.push("cod");
    return methods;
  }

  createOrder(input: unknown, buyer?: AuthUser): Order {
    const parsed = CreateOrderSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const { email, couponCode, paymentMethod, codDetails, items } = parsed.data;

    // Merge duplicate lines (same product + personalization) BEFORE the
    // stock check — per-line checks let 6+6 through against stock 9 and
    // double-charged per-line shipping.
    const merged = new Map<string, (typeof items)[number]>();
    for (const item of items) {
      const key = `${item.productId}\u0000${JSON.stringify(item.personalization)}`;
      const existing = merged.get(key);
      if (existing) existing.quantity += item.quantity;
      else merged.set(key, { ...item });
    }
    const lines = [...merged.values()].map((line) => ({
      line,
      product: this.catalog.product(line.productId),
    }));
    for (const { line, product } of lines) {
      if (product.stock < line.quantity) {
        throw new BadRequestException(`Only ${product.stock} left of "${product.title}".`);
      }
    }
    const valid = this.validMethods(lines.map((l) => l.product));
    if (!valid.includes(paymentMethod)) {
      const hasDigital = lines.some((l) => l.product.isDigital);
      const hasPhysical = lines.some((l) => !l.product.isDigital);
      throw new BadRequestException(
        paymentMethod === "cod"
          ? "Cash on Delivery is only for physical products. Remove digital items or pay online."
          : paymentMethod === "paddle"
            ? "Paddle covers digital products only. Physical items need Stripe or Cash on Delivery."
            : hasDigital && hasPhysical
              ? "Mixed digital + physical cart: pay with Stripe, or split into two orders."
              : `Payment method ${paymentMethod} is not valid for this cart.`,
      );
    }
    if (paymentMethod === "cod" && !codDetails) {
      throw new BadRequestException("Cash on Delivery needs name, phone, address and city.");
    }

    const coupon = couponCode
      ? this.data.coupons.find((c) => c.active && c.code.toUpperCase() === couponCode.toUpperCase())
      : undefined;
    if (couponCode && !coupon) throw new BadRequestException(`Coupon not found: ${couponCode}`);
    if (coupon?.expiresAt && new Date(coupon.expiresAt).getTime() <= Date.now())
      throw new BadRequestException(`Coupon ${coupon.code} has expired.`);
    if (coupon && coupon.shopId !== null && !lines.some((l) => l.product.shopId === coupon.shopId))
      throw new BadRequestException(`Coupon ${coupon.code} does not apply to the shops in this cart.`);

    const orderId = `order-${randomUUID().replaceAll("-", "").slice(0, 16)}`;
    const byShop = new Map<string, typeof lines>();
    for (const entry of lines) {
      const group = byShop.get(entry.product.shopId) ?? [];
      group.push(entry);
      byShop.set(entry.product.shopId, group);
    }

    const nowIso = new Date().toISOString();
    const subOrders: SubOrder[] = [];
    let totalCents = 0;
    let itemsCount = 0;

    for (const group of byShop.values()) {
      const first = group[0];
      if (!first) continue;
      const shop = this.data.shopById(first.product.shopId)!;
      const subtotalCents = group.reduce((s, { line, product }) => s + product.priceCents * line.quantity, 0);
      const shippingCents = group.reduce(
        (s, { product }) => s + (product.isDigital || product.freeShipping ? 0 : product.shippingCents),
        0,
      );
      const couponApplies = coupon && (coupon.shopId === null || coupon.shopId === shop.id);
      const discountCents = couponApplies ? Math.round((subtotalCents * coupon.percentOff) / 100) : 0;
      const commissionRate = this.data.commissionRate;
      const commissionCents = Math.round((subtotalCents - discountCents) * commissionRate);
      const isDigital = group.every(({ product }) => product.isDigital);
      const sub: SubOrder = {
        id: `sub-${randomUUID().replaceAll("-", "").slice(0, 16)}`,
        orderId,
        shopId: shop.id,
        shopSlug: shop.slug,
        shopName: shop.name,
        status: paymentMethod === "cod" ? "pending_confirmation" : "pending_payment",
        items: group.map(({ line, product }) => ({
          productId: product.id,
          title: product.title,
          priceCents: product.priceCents,
          quantity: line.quantity,
          gradient: product.gradient,
          emoji: product.emoji,
          imageUrl: product.imageUrl,
          personalization: line.personalization,
        })),
        subtotalCents,
        shippingCents,
        discountCents,
        commissionCents,
        commissionRate,
        sellerEarningsCents: subtotalCents - discountCents + shippingCents - commissionCents,
        isDigital,
        paymentMethod,
        trackingNote: "",
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      subOrders.push(sub);
      totalCents += subtotalCents - discountCents + shippingCents;
      itemsCount += group.reduce((s, { line }) => s + line.quantity, 0);
      for (const { line, product } of group) {
        product.stock -= line.quantity;
        product.soldCount += line.quantity;
        shop.salesCount += line.quantity;
      }
    }

    const codFeeCents = paymentMethod === "cod" ? this.data.codFeeCents : 0;
    totalCents += codFeeCents;

    const order: Order = {
      id: orderId,
      buyerId: buyer?.id ?? null,
      email,
      status: paymentMethod === "cod" ? "pending_confirmation" : "pending_payment",
      subOrders,
      itemsCount,
      totalCents,
      currency: "USD",
      couponCode: coupon?.code ?? null,
      paymentMethod,
      codDetails: paymentMethod === "cod" ? codDetails! : null,
      codFeeCents,
      paddleTransactionId: null,
      createdAt: nowIso,
    };
    this.data.orders.push(order);
    this.logger.log(
      `Order ${order.id} created via ${paymentMethod}: ${subOrders.length} sub-order(s), total ${totalCents}c`,
    );
    return order;
  }

  private recomputeOrderStatus(order: Order) {
    const statuses = order.subOrders.map((s) => s.status);
    // Cancelled/refused sub-orders do not drag the whole order backwards
    // when other sellers fulfilled theirs.
    const active = statuses.filter((s) => s !== "cancelled" && s !== "refused");
    if (active.length === 0) {
      order.status = statuses.includes("cancelled") ? "cancelled" : "refused";
    } else if (active.every((s) => ["delivered", "completed", "delivered_paid"].includes(s))) {
      order.status =
        active.includes("delivered_paid") && !active.includes("delivered") ? "delivered_paid" : "delivered";
    } else if (active.includes("shipped")) order.status = "shipped";
    else if (active.includes("confirmed")) order.status = "confirmed";
    else if (active.includes("paid")) order.status = "paid";
    else if (active.includes("pending_confirmation")) order.status = "pending_confirmation";
    else order.status = active[0] ?? order.status;
  }

  /** Allowed status transitions per payment method. */
  private transitions(sub: SubOrder): Partial<Record<SubOrderStatus, SubOrderStatus[]>> {
    if (sub.paymentMethod === "cod") {
      return {
        pending_confirmation: ["confirmed", "cancelled"],
        confirmed: ["shipped", "cancelled"],
        shipped: ["delivered_paid", "refused"],
      };
    }
    return {
      pending_payment: ["paid", "cancelled"],
      paid: sub.isDigital ? ["delivered", "refunded"] : ["shipped", "refunded"],
      shipped: ["delivered"],
      delivered: ["completed", "refunded"],
    };
  }

  transition(subId: string, next: SubOrderStatus, trackingNote?: string): SubOrder {
    const found = this.data.subOrderById(subId);
    if (!found) throw new NotFoundException(`Sub-order not found: ${subId}`);
    const { order, sub } = found;
    const allowed = this.transitions(sub)[sub.status] ?? [];
    if (!allowed.includes(next)) {
      throw new BadRequestException(
        `Cannot move ${sub.paymentMethod.toUpperCase()} sub-order from ${sub.status} to ${next}. Allowed: ${allowed.join(", ") || "none"}.`,
      );
    }
    sub.status = next;
    sub.updatedAt = new Date().toISOString();
    if (trackingNote) sub.trackingNote = trackingNote;
    if (next === "cancelled" || next === "refused") this.restock(sub);
    this.recomputeOrderStatus(order);
    return sub;
  }

  private restock(sub: SubOrder) {
    for (const item of sub.items) {
      const p = this.data.productBySlugOrId(item.productId);
      if (p) {
        p.stock += item.quantity;
        p.soldCount = Math.max(0, p.soldCount - item.quantity);
        const shop = this.data.shopById(sub.shopId);
        if (shop) shop.salesCount = Math.max(0, shop.salesCount - item.quantity);
      }
    }
  }

  /**
   * DEMO ONLY: simulate a successful Paddle/Stripe payment when the provider
   * is not configured, so the full flow can be tested locally. Refuses when
   * the provider IS configured (real webhooks must drive status then), when
   * the production safety gate is off (ALLOW_DEMO_PAY, defaults off in
   * production), and never applies to COD.
   */
  demoPay(orderId: string): Order {
    const order = this.data.orderById(orderId);
    if (!order) throw new NotFoundException(`Order not found: ${orderId}`);
    if (!features.demoPay)
      throw new ForbiddenException(
        "Demo payment simulation is disabled on this deployment. " +
          "Set ALLOW_DEMO_PAY=true only for a private test deploy.",
      );
    if (order.paymentMethod === "cod")
      throw new BadRequestException(
        "COD orders are paid in cash on delivery — there is nothing to simulate.",
      );
    if (order.paymentMethod === "paddle" && this.paddleConfigured)
      throw new BadRequestException("Paddle is configured: real checkout + webhook drive payment status.");
    if (order.paymentMethod === "stripe" && this.stripeConfigured)
      throw new BadRequestException("Stripe is configured: real checkout + webhook drive payment status.");
    for (const sub of order.subOrders) {
      if (sub.status === "pending_payment") {
        sub.status = sub.isDigital ? "delivered" : "paid";
        sub.updatedAt = new Date().toISOString();
        if (sub.isDigital) sub.trackingNote = "Digital delivery sent (demo).";
      }
    }
    this.recomputeOrderStatus(order);
    return order;
  }

  /** Stripe Checkout Session (env-gated). Without STRIPE_SECRET_KEY returns
   *  not_configured — never a fake session. */
  async stripeSession(orderId: string) {
    const order = this.data.orderById(orderId);
    if (!order) throw new NotFoundException(`Order not found: ${orderId}`);
    if (order.paymentMethod !== "stripe") throw new BadRequestException("This is not a Stripe order.");
    if (order.status !== "pending_payment")
      throw new BadRequestException(`Order is ${order.status}; it cannot be paid again.`);
    if (!this.stripeConfigured) {
      return {
        status: "not_configured",
        message:
          "Stripe is not configured. Set STRIPE_SECRET_KEY (requires a Stripe-supported-country account — not available to Palestine-based businesses).",
      };
    }
    const params = new URLSearchParams({
      mode: "payment",
      success_url: `${env.WEB_ORIGIN}/account/orders?paid=${order.id}`,
      cancel_url: `${env.WEB_ORIGIN}/checkout`,
      customer_email: order.email,
      "metadata[orderId]": order.id,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(order.totalCents),
      "line_items[0][price_data][product_data][name]": `Souqly order ${order.id}`,
    });
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      this.logger.error(`Stripe session failed ${res.status}: ${await res.text()}`);
      throw new BadRequestException("Could not start Stripe checkout. Please try again.");
    }
    const session = (await res.json()) as { id: string; url: string };
    return { status: "created", sessionId: session.id, url: session.url };
  }

  /** Paddle transaction for overlay checkout (env-gated, digital only). */
  async paddleCheckout(orderId: string) {
    const order = this.data.orderById(orderId);
    if (!order) throw new NotFoundException(`Order not found: ${orderId}`);
    if (order.paymentMethod !== "paddle") throw new BadRequestException("This is not a Paddle order.");
    if (order.status !== "pending_payment")
      throw new BadRequestException(`Order is ${order.status}; it cannot be paid again.`);
    if (order.subOrders.some((s) => !s.isDigital)) {
      throw new BadRequestException(
        "Paddle covers digital products only; this order contains physical items.",
      );
    }
    // The transaction below is built from undiscounted unit prices; until
    // Paddle discount wiring lands, refuse coupon orders rather than
    // overcharging the buyer.
    if (order.subOrders.some((s) => s.discountCents > 0)) {
      throw new BadRequestException(
        "Coupon discounts are not yet supported on Paddle checkout. Remove the coupon or pay with Stripe.",
      );
    }
    if (!this.paddleConfigured) {
      return {
        status: "not_configured",
        message: "Paddle is not configured. Set PADDLE_API_KEY + NEXT_PUBLIC_PADDLE_CLIENT_TOKEN.",
      };
    }
    const base = env.PADDLE_ENV === "live" ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";
    const res = await fetch(`${base}/transactions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        items: order.subOrders
          .flatMap((s) => s.items)
          .map((i) => ({
            quantity: i.quantity,
            price: {
              description: i.title,
              unit_price: { amount: String(i.priceCents), currency_code: "USD" },
              product: { name: i.title, tax_category: "digital-goods" },
            },
          })),
        custom_data: { orderId: order.id },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      this.logger.error(`Paddle transaction failed ${res.status}: ${await res.text()}`);
      throw new BadRequestException("Could not start Paddle checkout. Please try again.");
    }
    const data = (await res.json()) as { data: { id: string } };
    order.paddleTransactionId = data.data.id;
    return { status: "created", transactionId: data.data.id };
  }

  getOrder(id: string, user?: AuthUser, email?: string): Order {
    const order = this.data.orderById(id);
    if (!order) throw new NotFoundException(`Order not found: ${id}`);
    const isOwner = user && (order.buyerId === user.id || user.roles.includes("admin"));
    const emailMatch = email && order.email.toLowerCase() === email.toLowerCase();
    if (!isOwner && !emailMatch) throw new ForbiddenException("This order belongs to another buyer.");
    return order;
  }

  cancelOrder(id: string, user: AuthUser): Order {
    const order = this.getOrder(id, user);
    for (const sub of order.subOrders) {
      if (["pending_confirmation", "pending_payment"].includes(sub.status)) {
        this.transition(sub.id, "cancelled");
      }
    }
    this.recomputeOrderStatus(order);
    return order;
  }

  confirmReceipt(subId: string, user: AuthUser): SubOrder {
    const found = this.data.subOrderById(subId);
    if (!found) throw new NotFoundException(`Sub-order not found: ${subId}`);
    if (found.order.buyerId !== user.id) throw new ForbiddenException("This order belongs to another buyer.");
    return this.transition(subId, "completed");
  }
}

@Controller()
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly data: DataService,
  ) {}

  @Public()
  @Get("payments/methods")
  methods() {
    return this.orders.paymentMethods();
  }

  @Public()
  @Post("orders")
  create(@Body() body: unknown, @CurrentUser() user?: AuthUser) {
    return this.orders.createOrder(body, user);
  }

  @Get("orders/mine")
  mine(@CurrentUser() user: AuthUser) {
    return this.data.ordersForBuyer(user.id);
  }

  @Public()
  @Get("orders/:id")
  get(@Param("id") id: string, @CurrentUser() user?: AuthUser, @Query("email") email?: string) {
    return this.orders.getOrder(id, user, email);
  }

  @Patch("orders/:id/cancel")
  cancel(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.orders.cancelOrder(id, user);
  }

  @Patch("orders/sub/:subId/confirm-receipt")
  confirmReceipt(@Param("subId") subId: string, @CurrentUser() user: AuthUser) {
    return this.orders.confirmReceipt(subId, user);
  }

  /** Demo-only payment simulation (provider not configured). */
  @Public()
  @Post("orders/:id/demo-pay")
  demoPay(@Param("id") id: string) {
    return this.orders.demoPay(id);
  }

  @Public()
  @Post("payments/stripe/session")
  stripeSession(@Body() body: unknown) {
    const parsed = OrderIdBodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return this.orders.stripeSession(parsed.data.orderId);
  }

  @Public()
  @Post("payments/paddle/checkout")
  paddleCheckout(@Body() body: unknown) {
    const parsed = OrderIdBodySchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    return this.orders.paddleCheckout(parsed.data.orderId);
  }
}

@Module({
  imports: [CatalogModule],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
