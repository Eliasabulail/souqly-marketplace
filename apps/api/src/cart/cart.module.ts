import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Injectable,
  Module,
  Param,
  Post,
} from "@nestjs/common";
import { randomUUID } from "crypto";
import { AddToCartSchema, type CartItem } from "@ai-store/shared";
import { Public } from "../auth/auth.module";
import { CatalogModule } from "../catalog/catalog.module";
import { CatalogService } from "../catalog/catalog.service";

/**
 * Server-side multi-seller cart keyed by x-session-id (in-memory for this
 * phase; carts/cart_items tables exist in the Drizzle schema). The web app
 * also keeps a persisted Zustand cart for instant UX, grouped by shop.
 */
@Injectable()
export class CartService {
  private carts = new Map<string, CartItem[]>();
  constructor(private readonly catalog: CatalogService) {}

  private assertSession(sessionId: string): void {
    if (!sessionId || sessionId.length > 128) throw new BadRequestException("Invalid cart session id.");
  }

  getCart(sessionId: string): CartItem[] {
    this.assertSession(sessionId);
    return this.carts.get(sessionId) ?? [];
  }

  addItem(sessionId: string, input: unknown): CartItem {
    this.assertSession(sessionId);
    const parsed = AddToCartSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const product = this.catalog.product(parsed.data.productId);
    const item: CartItem = {
      id: randomUUID(),
      productId: product.id,
      slug: product.slug,
      title: product.title,
      priceCents: product.priceCents,
      gradient: product.gradient,
      emoji: product.emoji,
      imageUrl: product.imageUrl,
      quantity: parsed.data.quantity,
      shopId: product.shopId,
      shopSlug: product.shopSlug,
      shopName: product.shopName,
      isDigital: product.isDigital,
      freeShipping: product.freeShipping,
      shippingCents: product.shippingCents,
      personalization: parsed.data.personalization,
    };
    const cart = this.getCart(sessionId);
    // Merge repeat adds of the same product + personalization; cap the
    // cart so a public endpoint cannot grow memory without bound.
    const existing = cart.find(
      (i) =>
        i.productId === item.productId &&
        JSON.stringify(i.personalization) === JSON.stringify(item.personalization),
    );
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + item.quantity);
      this.carts.set(sessionId, cart);
      return existing;
    }
    if (cart.length >= 100) throw new BadRequestException("Cart is full (100 lines).");
    cart.push(item);
    this.carts.set(sessionId, cart);
    return item;
  }

  removeItem(sessionId: string, itemId: string): CartItem[] {
    this.assertSession(sessionId);
    const cart = this.getCart(sessionId).filter((i) => i.id !== itemId);
    this.carts.set(sessionId, cart);
    return cart;
  }

  summary(sessionId: string) {
    const items = this.getCart(sessionId);
    const byShop = new Map<
      string,
      { shopId: string; shopSlug: string; shopName: string; items: CartItem[]; subtotalCents: number }
    >();
    for (const item of items) {
      const group = byShop.get(item.shopId) ?? {
        shopId: item.shopId,
        shopSlug: item.shopSlug,
        shopName: item.shopName,
        items: [],
        subtotalCents: 0,
      };
      group.items.push(item);
      group.subtotalCents += item.priceCents * item.quantity;
      byShop.set(item.shopId, group);
    }
    return {
      items,
      groups: [...byShop.values()],
      totalCents: items.reduce((s, i) => s + i.priceCents * i.quantity, 0),
      hasDigital: items.some((i) => i.isDigital),
      hasPhysical: items.some((i) => !i.isDigital),
    };
  }
}

@Controller("cart")
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Public()
  @Get()
  get(@Headers("x-session-id") sessionId = "guest") {
    return this.cart.summary(sessionId);
  }

  @Public()
  @Post("items")
  add(@Headers("x-session-id") sessionId = "guest", @Body() body: unknown) {
    return this.cart.addItem(sessionId, body);
  }

  @Public()
  @Delete("items/:id")
  remove(@Headers("x-session-id") sessionId = "guest", @Param("id") id: string) {
    this.cart.removeItem(sessionId, id);
    return this.cart.summary(sessionId);
  }
}

@Module({
  imports: [CatalogModule],
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}
