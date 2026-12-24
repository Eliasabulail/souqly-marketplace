import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  vector,
} from "drizzle-orm/pg-core";

/**
 * Marketplace schema for Supabase PostgreSQL (+ pgvector for semantic
 * product search). Mirrors packages/shared types. Demo mode runs the same
 * model in memory (data/data.service.ts + db/seed-data.ts).
 */

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  roles: jsonb("roles").$type<string[]>().notNull().default(["buyer"]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shops = pgTable("shops", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id),
  tagline: text("tagline").notNull().default(""),
  brandColor: text("brand_color").notNull().default("#f97316"),
  rating: real("rating").notNull().default(0),
  reviewsCount: integer("reviews_count").notNull().default(0),
  salesCount: integer("sales_count").notNull().default(0),
  status: text("status").notNull().default("pending"), // active | pending | suspended
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  emoji: text("emoji").notNull().default("🛍️"),
  parentSlug: text("parent_slug"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    shopId: text("shop_id")
      .notNull()
      .references(() => shops.id),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    categorySlug: text("category_slug").notNull(),
    priceCents: integer("price_cents").notNull(),
    compareAtCents: integer("compare_at_cents"),
    stock: integer("stock").notNull().default(100),
    soldCount: integer("sold_count").notNull().default(0),
    rating: real("rating").notNull().default(0),
    reviewsCount: integer("reviews_count").notNull().default(0),
    gradient: text("gradient").notNull().default("from-orange-500 to-rose-500"),
    emoji: text("emoji").notNull().default("🛍️"),
    imageUrl: text("image_url"),
    images: jsonb("images").$type<string[]>().notNull().default([]),
    deliveryDays: integer("delivery_days").notNull().default(7),
    isDigital: boolean("is_digital").notNull().default(false),
    freeShipping: boolean("free_shipping").notNull().default(false),
    shippingCents: integer("shipping_cents").notNull().default(0),
    attributes: jsonb("attributes").$type<Record<string, string>>().notNull().default({}),
    personalizationFields: jsonb("personalization_fields").notNull().default([]),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    status: text("status").notNull().default("active"), // active | hidden | pending
    /** pgvector embedding for AI semantic search (1536-dim default) */
    embedding: vector("embedding", { dimensions: 1536 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("products_shop_idx").on(t.shopId),
    index("products_category_idx").on(t.categorySlug),
    // Hot paths: catalog listing (status + best sellers), deals, search sort.
    index("products_status_sold_idx").on(t.status, t.soldCount),
    index("products_status_price_idx").on(t.status, t.priceCents),
  ],
);

export const carts = pgTable("carts", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  userId: text("user_id").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const cartItems = pgTable("cart_items", {
  id: text("id").primaryKey(),
  cartId: text("cart_id")
    .notNull()
    .references(() => carts.id),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull().default(1),
  personalization: jsonb("personalization").$type<Record<string, string>>().notNull().default({}),
});

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    buyerId: text("buyer_id").references(() => users.id),
    email: text("email").notNull(),
    status: text("status").notNull().default("pending_payment"),
    totalCents: integer("total_cents").notNull(),
    couponCode: text("coupon_code"),
    paymentMethod: text("payment_method").notNull().default("stripe"), // paddle | stripe | cod
    codDetails: jsonb("cod_details").$type<{
      name: string;
      phone: string;
      address: string;
      city: string;
    } | null>(),
    codFeeCents: integer("cod_fee_cents").notNull().default(0),
    paddleTransactionId: text("paddle_transaction_id"),
    stripeSessionId: text("stripe_session_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_buyer_idx").on(t.buyerId),
    index("orders_email_idx").on(t.email),
    index("orders_created_idx").on(t.createdAt),
  ],
);

export const subOrders = pgTable(
  "sub_orders",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),
    shopId: text("shop_id")
      .notNull()
      .references(() => shops.id),
    status: text("status").notNull().default("pending_payment"),
    subtotalCents: integer("subtotal_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull().default(0),
    discountCents: integer("discount_cents").notNull().default(0),
    commissionCents: integer("commission_cents").notNull(),
    commissionRate: real("commission_rate").notNull(),
    sellerEarningsCents: integer("seller_earnings_cents").notNull(),
    isDigital: boolean("is_digital").notNull().default(false),
    paymentMethod: text("payment_method").notNull().default("stripe"),
    trackingNote: text("tracking_note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("sub_orders_shop_idx").on(t.shopId),
    index("sub_orders_order_idx").on(t.orderId),
    index("sub_orders_shop_status_idx").on(t.shopId, t.status),
  ],
);

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  subOrderId: text("sub_order_id")
    .notNull()
    .references(() => subOrders.id),
  productId: text("product_id").notNull(),
  title: text("title").notNull(),
  priceCents: integer("price_cents").notNull(),
  quantity: integer("quantity").notNull(),
  personalization: jsonb("personalization").$type<Record<string, string>>().notNull().default({}),
});

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    authorName: text("author_name").notNull(),
    rating: integer("rating").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    verified: boolean("verified").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("reviews_product_idx").on(t.productId), index("reviews_user_idx").on(t.userId)],
);

export const wishlist = pgTable(
  "wishlist",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
  },
  (t) => [uniqueIndex("wishlist_user_product_idx").on(t.userId, t.productId)],
);

export const coupons = pgTable("coupons", {
  id: text("id").primaryKey(),
  shopId: text("shop_id").references(() => shops.id), // null = platform-wide
  code: text("code").notNull().unique(),
  percentOff: integer("percent_off").notNull(),
  description: text("description").notNull().default(""),
  active: boolean("active").notNull().default(true),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const disputes = pgTable(
  "disputes",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id),
    subOrderId: text("sub_order_id")
      .notNull()
      .references(() => subOrders.id),
    buyerId: text("buyer_id")
      .notNull()
      .references(() => users.id),
    shopId: text("shop_id")
      .notNull()
      .references(() => shops.id),
    reason: text("reason").notNull(),
    description: text("description").notNull(),
    status: text("status").notNull().default("open"), // open | resolved | rejected
    aiSummary: text("ai_summary").notNull().default(""),
    resolutionNote: text("resolution_note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("disputes_status_idx").on(t.status), index("disputes_shop_idx").on(t.shopId)],
);

export const payouts = pgTable(
  "payouts",
  {
    id: text("id").primaryKey(),
    shopId: text("shop_id")
      .notNull()
      .references(() => shops.id),
    amountCents: integer("amount_cents").notNull(),
    status: text("status").notNull().default("pending"), // pending | paid | manual
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payouts_shop_status_idx").on(t.shopId, t.status)],
);

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id),
  shopSlug: text("shop_slug"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const messages = pgTable(
  "messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id),
    role: text("role").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("messages_conversation_idx").on(t.conversationId, t.createdAt)],
);

export const platformSettings = pgTable("platform_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});
