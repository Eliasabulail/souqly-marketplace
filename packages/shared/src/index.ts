import { z } from "zod";

/* =====================================================================
 * Souqly — AI marketplace (placeholder brand name).
 * Buyers shop across all sellers; sellers run shops; the platform takes
 * a commission per sale. AI shopping agent across the whole catalog.
 * ===================================================================== */

export const RoleSchema = z.enum(["buyer", "seller", "admin"]);
export type Role = z.infer<typeof RoleSchema>;

/** Default platform commission. Admin can change it at runtime (demo). */
export const DEFAULT_COMMISSION_RATE = 0.1; // 10%

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
export function discountPercent(p: { priceCents: number; compareAtCents: number | null }): number | null {
  if (!p.compareAtCents || p.compareAtCents <= p.priceCents) return null;
  return Math.round((1 - p.priceCents / p.compareAtCents) * 100);
}

/* ---------- Users / auth ---------- */

export const AuthUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  roles: z.array(RoleSchema).default(["buyer"]),
});
export type AuthUser = z.infer<typeof AuthUserSchema>;

export const SignupSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(6).max(128),
  displayName: z.string().min(1).max(80),
  accountType: z.enum(["buyer", "seller"]).default("buyer"),
});
export type SignupInput = z.infer<typeof SignupSchema>;
export const LoginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
});
export type LoginInput = z.infer<typeof LoginSchema>;

/* ---------- Catalog ---------- */

export const CategorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  emoji: z.string(),
  parentSlug: z.string().nullable().default(null),
});
export type Category = z.infer<typeof CategorySchema>;

export const ShopStatusSchema = z.enum(["active", "pending", "suspended"]);
export type ShopStatus = z.infer<typeof ShopStatusSchema>;

export const ShopSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  ownerId: z.string(),
  tagline: z.string().default(""),
  brandColor: z.string().default("#f97316"),
  rating: z.number().min(0).max(5).default(0),
  reviewsCount: z.number().int().nonnegative().default(0),
  salesCount: z.number().int().nonnegative().default(0),
  status: ShopStatusSchema.default("active"),
  createdAt: z.string(),
});
export type Shop = z.infer<typeof ShopSchema>;

export const PersonalizationFieldSchema = z.object({
  key: z.string().min(1).max(60),
  label: z.string().min(1).max(120),
  type: z.enum(["text", "textarea", "color", "select"]),
  required: z.boolean().default(false),
  placeholder: z.string().max(160).optional(),
  maxLength: z.number().int().min(1).max(2000).optional(),
  options: z.array(z.string().max(80)).max(24).optional(),
});

/** Buyer-supplied personalization values: bounded keys/values/count. */
export const PersonalizationSchema = z
  .record(z.string().min(1).max(60), z.string().max(500))
  .refine((v) => Object.keys(v).length <= 12, { message: "Too many personalization fields." });
export type PersonalizationField = z.infer<typeof PersonalizationFieldSchema>;

export const ProductStatusSchema = z.enum(["active", "hidden", "pending"]);
export type ProductStatus = z.infer<typeof ProductStatusSchema>;

export const ProductSchema = z.object({
  id: z.string(),
  shopId: z.string(),
  shopSlug: z.string(),
  shopName: z.string(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  categorySlug: z.string(),
  priceCents: z.number().int().nonnegative(),
  compareAtCents: z.number().int().nonnegative().nullable(),
  currency: z.literal("USD"),
  stock: z.number().int().nonnegative().default(100),
  soldCount: z.number().int().nonnegative().default(0),
  rating: z.number().min(0).max(5),
  reviewsCount: z.number().int().nonnegative(),
  gradient: z.string(),
  emoji: z.string().default("🛍️"),
  /** Real product photo; null falls back to gradient + emoji. */
  imageUrl: z.string().url().nullable().default(null),
  images: z.array(z.string().url()).default([]),
  /** 0 = instant digital delivery */
  deliveryDays: z.number().int().nonnegative().default(7),
  isDigital: z.boolean().default(false),
  freeShipping: z.boolean().default(false),
  shippingCents: z.number().int().nonnegative().default(0),
  attributes: z
    .record(z.string().min(1).max(60), z.string().max(300))
    .refine((v) => Object.keys(v).length <= 24, { message: "Too many attributes." })
    .default({}),
  personalizationFields: z.array(PersonalizationFieldSchema).default([]),
  tags: z.array(z.string()).default([]),
  status: ProductStatusSchema.default("active"),
  createdAt: z.string(),
});
export type Product = z.infer<typeof ProductSchema>;

const slugRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const ProductInputSchema = z.object({
  title: z.string().min(3).max(180),
  slug: z.string().min(3).max(90).regex(slugRe).optional(),
  description: z.string().min(10).max(3000),
  categorySlug: z.string().min(1),
  priceCents: z.number().int().positive().max(10000000),
  compareAtCents: z.number().int().positive().nullable().default(null),
  stock: z.number().int().nonnegative().max(1000000).default(100),
  // Allowlisted Tailwind gradient pair only — this string lands in a
  // className, so arbitrary seller classes must never reach the DOM.
  gradient: z
    .string()
    .regex(/^from-[a-z]+-[0-9]{3} to-[a-z]+-[0-9]{3}$/)
    .default("from-orange-500 to-rose-500"),
  emoji: z.string().max(8).default("🛍️"),
  imageUrl: z.string().url().nullable().default(null),
  images: z.array(z.string().url()).max(12).default([]),
  deliveryDays: z.number().int().nonnegative().max(90).default(7),
  isDigital: z.boolean().default(false),
  freeShipping: z.boolean().default(false),
  shippingCents: z.number().int().nonnegative().max(100000).default(0),
  attributes: z.record(z.string(), z.string()).default({}),
  personalizationFields: z.array(PersonalizationFieldSchema).max(8).default([]),
  tags: z.array(z.string().max(40)).max(24).default([]),
});
export type ProductInput = z.infer<typeof ProductInputSchema>;

export const CreateShopSchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(3).max(40).regex(slugRe, "Lowercase letters, numbers and hyphens only"),
  tagline: z.string().max(160).default(""),
  brandColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#f97316"),
});
export type CreateShopInput = z.infer<typeof CreateShopSchema>;
export const UpdateShopSchema = CreateShopSchema.partial();
export type UpdateShopInput = z.infer<typeof UpdateShopSchema>;

/* ---------- Reviews / wishlist / coupons ---------- */

export const ReviewSchema = z.object({
  id: z.string(),
  productId: z.string(),
  userId: z.string(),
  authorName: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  body: z.string(),
  verified: z.boolean().default(false),
  createdAt: z.string(),
});
export type Review = z.infer<typeof ReviewSchema>;

export const ReviewInputSchema = z.object({
  productId: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(2).max(120),
  body: z.string().min(2).max(2000),
});
export type ReviewInput = z.infer<typeof ReviewInputSchema>;

export const CouponSchema = z.object({
  id: z.string(),
  shopId: z.string().nullable(), // null = platform-wide
  shopName: z.string().nullable().default(null),
  code: z.string(),
  percentOff: z.number().int().min(1).max(90),
  description: z.string().default(""),
  active: z.boolean().default(true),
  expiresAt: z.string().nullable().default(null),
  createdAt: z.string(),
});
export type Coupon = z.infer<typeof CouponSchema>;

export const CouponInputSchema = z.object({
  code: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[A-Z0-9-]+$/i, "Letters, numbers and hyphens"),
  percentOff: z.number().int().min(1).max(90),
  description: z.string().max(160).default(""),
});
export type CouponInput = z.infer<typeof CouponInputSchema>;

/* ---------- Cart (multi-seller) ---------- */

export const CartItemSchema = z.object({
  id: z.string(),
  productId: z.string(),
  slug: z.string(),
  title: z.string(),
  priceCents: z.number().int().nonnegative(),
  gradient: z.string(),
  emoji: z.string().default("🛍️"),
  imageUrl: z.string().url().nullable().default(null),
  quantity: z.number().int().positive(),
  shopId: z.string(),
  shopSlug: z.string(),
  shopName: z.string(),
  isDigital: z.boolean().default(false),
  freeShipping: z.boolean().default(false),
  shippingCents: z.number().int().nonnegative().default(0),
  personalization: PersonalizationSchema.default({}),
});
export type CartItem = z.infer<typeof CartItemSchema>;

export const AddToCartSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive().max(99).default(1),
  personalization: PersonalizationSchema.default({}),
});
export type AddToCartInput = z.infer<typeof AddToCartSchema>;

/* ---------- Payments ----------
 * Paddle: digital products only (merchant of record; no physical goods).
 * Stripe: any product, but Stripe accounts are NOT available to
 *   Palestine-based businesses — activates only with a supported-country
 *   account/entity. Env-gated, never faked.
 * COD: cash on delivery, physical products only, delivery area only.
 *   Seller earnings are credited only after `delivered_paid`.
 */
export const PaymentMethodSchema = z.enum(["paddle", "stripe", "cod"]);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const CodDetailsSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(6).max(30),
  address: z.string().min(5).max(300),
  city: z.string().min(2).max(80),
});
export type CodDetails = z.infer<typeof CodDetailsSchema>;

export interface PaymentMethodsInfo {
  paddle: { configured: boolean; note: string };
  stripe: { configured: boolean; note: string };
  cod: { enabled: boolean; feeCents: number; note: string };
}

/* ---------- Orders: one order, sub-orders per seller ---------- */

export const SubOrderStatusSchema = z.enum([
  // Paddle / Stripe (prepaid)
  "pending_payment",
  "paid",
  "shipped",
  "delivered",
  "completed",
  // Cash on Delivery (physical only): seller confirms, ships, collects cash
  "pending_confirmation",
  "confirmed",
  "delivered_paid",
  "refused",
  "cancelled",
  "refunded",
]);
export type SubOrderStatus = z.infer<typeof SubOrderStatusSchema>;

export const OrderItemSchema = z.object({
  productId: z.string(),
  title: z.string(),
  priceCents: z.number().int().nonnegative(),
  quantity: z.number().int().positive(),
  gradient: z.string().default("from-orange-500 to-rose-500"),
  emoji: z.string().default("🛍️"),
  imageUrl: z.string().url().nullable().default(null),
  personalization: PersonalizationSchema.default({}),
});
export type OrderItem = z.infer<typeof OrderItemSchema>;

export const SubOrderSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  shopId: z.string(),
  shopSlug: z.string(),
  shopName: z.string(),
  status: SubOrderStatusSchema,
  items: z.array(OrderItemSchema),
  subtotalCents: z.number().int().nonnegative(),
  shippingCents: z.number().int().nonnegative().default(0),
  discountCents: z.number().int().nonnegative().default(0),
  /** platform commission taken from subtotal */
  commissionCents: z.number().int().nonnegative(),
  commissionRate: z.number().min(0).max(1),
  /** what the seller earns (subtotal + shipping - discount - commission) */
  sellerEarningsCents: z.number().int(),
  isDigital: z.boolean().default(false),
  paymentMethod: PaymentMethodSchema.default("stripe"),
  trackingNote: z.string().default(""),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type SubOrder = z.infer<typeof SubOrderSchema>;

export const OrderSchema = z.object({
  id: z.string(),
  buyerId: z.string().nullable(),
  email: z.string().email(),
  status: SubOrderStatusSchema,
  subOrders: z.array(SubOrderSchema),
  itemsCount: z.number().int().nonnegative(),
  totalCents: z.number().int().nonnegative(),
  currency: z.literal("USD"),
  couponCode: z.string().nullable().default(null),
  paymentMethod: PaymentMethodSchema.default("stripe"),
  codDetails: CodDetailsSchema.nullable().default(null),
  codFeeCents: z.number().int().nonnegative().default(0),
  paddleTransactionId: z.string().nullable(),
  createdAt: z.string(),
});
export type Order = z.infer<typeof OrderSchema>;

export const CreateOrderSchema = z.object({
  email: z.string().email(),
  couponCode: z.string().max(24).optional(),
  paymentMethod: PaymentMethodSchema.default("stripe"),
  codDetails: CodDetailsSchema.optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().positive().max(99),
        personalization: PersonalizationSchema.default({}),
      }),
    )
    .min(1)
    .max(50),
});
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;

/* ---------- Disputes & payouts ---------- */

export const DisputeSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  subOrderId: z.string(),
  buyerId: z.string(),
  shopId: z.string(),
  shopName: z.string().default(""),
  reason: z.string(),
  description: z.string(),
  status: z.enum(["open", "resolved", "rejected"]),
  /** Summary for admin (template in demo, OpenRouter with key) */
  aiSummary: z.string().default(""),
  resolutionNote: z.string().default(""),
  createdAt: z.string(),
});
export type Dispute = z.infer<typeof DisputeSchema>;

export const DisputeInputSchema = z.object({
  subOrderId: z.string(),
  reason: z.string().min(3).max(120),
  description: z.string().min(5).max(2000),
});
export type DisputeInput = z.infer<typeof DisputeInputSchema>;

export const PayoutSchema = z.object({
  id: z.string(),
  shopId: z.string(),
  amountCents: z.number().int(),
  status: z.enum(["pending", "paid", "manual"]),
  note: z.string().default(""),
  createdAt: z.string(),
});
export type Payout = z.infer<typeof PayoutSchema>;

/* ---------- AI: chat agent + seller listing assistant ---------- */

export const ChatRoleSchema = z.enum(["user", "assistant", "system"]);
export type ChatRole = z.infer<typeof ChatRoleSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  role: ChatRoleSchema,
  content: z.string(),
  products: z.array(ProductSchema).optional(),
  createdAt: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ChatRequestSchema = z.object({
  /** optional: scope the agent to one shop (shop page chat). Slug-shaped
   *  only — it is interpolated into the system prompt. */
  shopSlug: z.string().max(40).regex(slugRe).optional(),
  conversationId: z.string().max(64).optional(),
  message: z.string().min(1).max(2000),
  // Client history may never carry a system role (prompt injection) and
  // each turn is bounded so history cannot blow up the model context.
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .max(30)
    .default([]),
});
export type ChatRequest = z.infer<typeof ChatRequestSchema>;

/** Server-sent events emitted by POST /chat/stream */
export type ChatStreamEvent =
  | { type: "token"; text: string }
  | { type: "products"; products: Product[] }
  | { type: "cart"; item: CartItem }
  | { type: "done"; conversationId: string; mode: "demo" | "openrouter" }
  | { type: "error"; message: string };

export const ListingAssistInputSchema = z.object({
  keywords: z.string().min(3).max(300),
  categorySlug: z.string().min(1).max(80),
  priceUsd: z.number().positive().max(100000).optional(),
});
export type ListingAssistInput = z.infer<typeof ListingAssistInputSchema>;

export interface ListingAssistResult {
  title: string;
  description: string;
  tags: string[];
  mode: "demo" | "openrouter";
}

/* ---------- Stats ---------- */

export interface SellerStats {
  shop: Shop;
  salesCents: number;
  earningsCents: number;
  commissionCents: number;
  ordersCount: number;
  pendingOrders: number;
  productsCount: number;
  recentSubOrders: SubOrder[];
  topProducts: Product[];
  commissionRate: number;
}

export interface EarningsInfo {
  shop: Shop;
  balanceCents: number; // earnings from completed/delivered, not yet paid out
  pendingCents: number; // earnings from paid/shipped, not yet released
  totalEarningsCents: number;
  totalCommissionCents: number;
  commissionRate: number;
  payouts: Payout[];
  payoutMethodNote: string;
}

export interface PlatformStats {
  gmvCents: number;
  commissionCents: number;
  ordersCount: number;
  buyersCount: number;
  sellersCount: number;
  shopsCount: number;
  productsCount: number;
  openDisputes: number;
  commissionRate: number;
  codFeeCents: number;
}

export interface AdminShopSummary extends Shop {
  ownerEmail: string;
  productsCount: number;
  ordersCount: number;
  revenueCents: number;
  commissionCents: number;
}

/* ------------------------------------------------------------------ */
/* Request DTOs — every API input is validated against these schemas.  */
/* Unknown fields are stripped by Zod's default object behaviour.      */
/* ------------------------------------------------------------------ */

export const PaginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(24),
  offset: z.coerce.number().int().min(0).default(0),
});
export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export const ProductSearchQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  category: z.string().trim().max(80).optional(),
  shop: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  freeShipping: z
    .enum(["1", "true", "0", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "1" || v === "true")),
  digital: z
    .enum(["1", "true", "0", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "1" || v === "true")),
  sort: z.enum(["relevance", "price-asc", "price-desc", "rating", "sold", "discount"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});
export type ProductSearchQuery = z.infer<typeof ProductSearchQuerySchema>;

export const OrderIdBodySchema = z.object({ orderId: z.string().min(1) });
export type OrderIdBody = z.infer<typeof OrderIdBodySchema>;

export const ShopStatusBodySchema = z.object({ status: ShopStatusSchema });
export const ProductStatusBodySchema = z.object({ status: ProductStatusSchema });
export const SubOrderStatusBodySchema = z.object({
  status: SubOrderStatusSchema,
  trackingNote: z.string().trim().max(500).optional(),
});
export const ResolveDisputeBodySchema = z.object({
  status: z.enum(["resolved", "rejected"]),
  resolutionNote: z.string().trim().max(1000).optional(),
});
export const PlatformSettingsBodySchema = z
  .object({
    commissionRate: z.number().min(0).max(0.5).optional(),
    codFeeCents: z.number().int().min(0).max(10_000).optional(),
  })
  .refine((v) => v.commissionRate !== undefined || v.codFeeCents !== undefined, {
    message: "Provide commissionRate and/or codFeeCents.",
  });
