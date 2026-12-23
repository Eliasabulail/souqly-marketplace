import { Injectable, Logger } from "@nestjs/common";
import { randomUUID } from "crypto";
import {
  DEFAULT_COMMISSION_RATE,
  type AuthUser,
  type Category,
  type Coupon,
  type Dispute,
  type Order,
  type Payout,
  type Product,
  type Review,
  type Role,
  type Shop,
  type SubOrder,
} from "@ai-store/shared";
import {
  seedCategories,
  seedCoupons,
  seedDisputes,
  seedOrders,
  seedPayouts,
  seedProducts,
  seedReviews,
  seedShops,
  seedUsers,
  seedWishlist,
  type SeedUser,
} from "../db/seed-data";

/**
 * Runtime data layer. Demo mode: in-memory marketplace seed (4 seller shops,
 * 300 products) so everything runs with zero keys. With DATABASE_URL set, the
 * Drizzle schema (db/schema.ts) + seed script provide the same tables in
 * Supabase PostgreSQL; write paths still run here in this phase (see README).
 */
@Injectable()
export class DataService {
  private readonly logger = new Logger(DataService.name);
  users: SeedUser[] = structuredClone(seedUsers);
  shops: Shop[] = structuredClone(seedShops);
  categories: Category[] = structuredClone(seedCategories);
  products: Product[] = structuredClone(seedProducts);
  orders: Order[] = structuredClone(seedOrders);
  reviews: Review[] = structuredClone(seedReviews);
  coupons: Coupon[] = structuredClone(seedCoupons);
  disputes: Dispute[] = structuredClone(seedDisputes);
  payouts: Payout[] = structuredClone(seedPayouts);
  wishlist: Array<{ userId: string; productId: string }> = structuredClone(seedWishlist);
  tokens = new Map<string, string>(); // token -> userId (demo auth)
  commissionRate = DEFAULT_COMMISSION_RATE;
  /** Flat Cash-on-Delivery fee charged to the buyer (admin-configurable). */
  codFeeCents = 200;

  constructor() {
    this.logger.warn(
      "Data layer: in-memory marketplace demo (4 shops, 300 products). Set DATABASE_URL + run seed for Supabase persistence.",
    );
  }

  /* users / auth */
  userByEmail(email: string) {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }
  userById(id: string) {
    return this.users.find((u) => u.id === id);
  }
  createUser(email: string, password: string, displayName: string, roles: Role[] = ["buyer"]): SeedUser {
    const user: SeedUser = { id: `user-${randomUUID()}`, email, password, displayName, roles };
    this.users.push(user);
    return user;
  }
  addRole(userId: string, role: Role) {
    const u = this.userById(userId);
    if (u && !u.roles.includes(role)) u.roles.push(role);
  }
  issueToken(userId: string): string {
    const t = `demo_${randomUUID()}`;
    this.tokens.set(t, userId);
    return t;
  }
  userForToken(token?: string): SeedUser | undefined {
    if (!token) return undefined;
    const id = this.tokens.get(token);
    return id ? this.userById(id) : undefined;
  }
  publicUser(u: SeedUser): AuthUser {
    return { id: u.id, email: u.email, displayName: u.displayName, roles: u.roles };
  }

  /* shops */
  shopBySlug(slug: string) {
    return this.shops.find((s) => s.slug === slug);
  }
  shopById(id: string) {
    return this.shops.find((s) => s.id === id);
  }
  shopForOwner(userId: string) {
    return this.shops.find((s) => s.ownerId === userId);
  }

  /* products */
  productBySlugOrId(slugOrId: string) {
    return this.products.find((p) => p.slug === slugOrId || p.id === slugOrId);
  }
  /** Products visible to buyers: active product in an active shop. */
  visibleProducts(): Product[] {
    const activeShops = new Set(this.shops.filter((s) => s.status === "active").map((s) => s.id));
    return this.products.filter((p) => p.status === "active" && activeShops.has(p.shopId));
  }
  productsForShop(shopId: string) {
    return this.products.filter((p) => p.shopId === shopId);
  }

  /* orders / sub-orders */
  orderById(id: string) {
    return this.orders.find((o) => o.id === id);
  }
  subOrdersForShop(shopId: string): SubOrder[] {
    return this.orders
      .flatMap((o) => o.subOrders)
      .filter((s) => s.shopId === shopId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  subOrderById(id: string): { order: Order; sub: SubOrder } | undefined {
    for (const order of this.orders) {
      const sub = order.subOrders.find((s) => s.id === id);
      if (sub) return { order, sub };
    }
    return undefined;
  }
  ordersForBuyer(userId: string) {
    return this.orders
      .filter((o) => o.buyerId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
