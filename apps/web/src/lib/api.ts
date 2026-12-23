import type {
  AdminShopSummary,
  AuthUser,
  Category,
  Coupon,
  Dispute,
  EarningsInfo,
  ListingAssistResult,
  Order,
  PaymentMethodsInfo,
  Payout,
  PlatformStats,
  Product,
  Review,
  SellerStats,
  Shop,
  SubOrder,
} from "@ai-store/shared";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export interface ProductDetail {
  product: Product;
  shop: Shop;
  reviews: Review[];
  related: Product[];
}
export type SellerSubOrder = SubOrder & { buyerEmail: string; codDetails: Order["codDetails"] };
export type AdminPayout = Payout & { shopName: string };

/**
 * Fetch helper. Catalog GETs pass `revalidate` so Next.js can cache/ISR
 * them on the server; everything user-specific stays no-store. On the
 * client, TanStack Query owns caching (see Providers defaults).
 */
async function req<T>(
  path: string,
  init: RequestInit & { revalidate?: number } = {},
  token?: string | null,
): Promise<T> {
  const { revalidate, ...rest } = init;
  const isServer = typeof window === "undefined";
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    ...(isServer && revalidate != null ? { next: { revalidate } } : { cache: "no-store" as const }),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    let msg = `API ${res.status} on ${path}`;
    try {
      const body = await res.json();
      msg = body.message ?? msg;
      if (Array.isArray(msg)) msg = msg.join(", ");
    } catch {
      /* keep */
    }
    throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
  }
  return res.json() as Promise<T>;
}
const get = <T>(path: string, token?: string | null) => req<T>(path, {}, token);
/** Cached catalog read (ISR on server, 60s window). */
const getCached = <T>(path: string) => req<T>(path, { revalidate: 60 });
const post = <T>(path: string, body: unknown, token?: string | null) =>
  req<T>(path, { method: "POST", body: JSON.stringify(body) }, token);
const patch = <T>(path: string, body: unknown, token?: string | null) =>
  req<T>(path, { method: "PATCH", body: JSON.stringify(body) }, token);
const del = <T>(path: string, token?: string | null) => req<T>(path, { method: "DELETE" }, token);

export interface ProductQuery {
  q?: string;
  category?: string;
  shop?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  freeShipping?: boolean;
  digital?: boolean;
  sort?: string;
  limit?: number;
  offset?: number;
}

export const api = {
  /* marketplace catalog */
  categories: () => getCached<Category[]>("/categories"),
  category: (slug: string) => getCached<Category>(`/categories/${slug}`),
  shops: () => getCached<Shop[]>("/shops"),
  shop: (slug: string) => getCached<Shop & { productsCount: number }>(`/shops/${slug}`),
  products: (params: ProductQuery = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.category) qs.set("category", params.category);
    if (params.shop) qs.set("shop", params.shop);
    if (params.minPrice != null) qs.set("minPrice", String(params.minPrice));
    if (params.maxPrice != null) qs.set("maxPrice", String(params.maxPrice));
    if (params.minRating != null) qs.set("minRating", String(params.minRating));
    if (params.freeShipping) qs.set("freeShipping", "1");
    if (params.digital != null) qs.set("digital", params.digital ? "1" : "0");
    if (params.sort) qs.set("sort", params.sort);
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.offset) qs.set("offset", String(params.offset));
    const suffix = qs.toString() ? `?${qs}` : "";
    return getCached<Product[]>(`/products${suffix}`);
  },
  product: (slug: string) => getCached<ProductDetail>(`/products/${encodeURIComponent(slug)}`),
  deals: (limit = 12) => getCached<Product[]>(`/deals?limit=${limit}`),
  recommendations: (category?: string, limit = 12) =>
    getCached<Product[]>(`/recommendations?limit=${limit}${category ? `&category=${category}` : ""}`),

  /* payments + orders */
  paymentMethods: () => get<PaymentMethodsInfo>("/payments/methods"),
  createOrder: (body: unknown, token?: string | null) => post<Order>("/orders", body, token),
  myOrders: (token: string) => get<Order[]>("/orders/mine", token),
  order: (id: string, token?: string | null, email?: string) =>
    get<Order>(`/orders/${id}${email ? `?email=${encodeURIComponent(email)}` : ""}`, token),
  cancelOrder: (token: string, id: string) => patch<Order>(`/orders/${id}/cancel`, {}, token),
  confirmReceipt: (token: string, subId: string) =>
    patch<SubOrder>(`/orders/sub/${subId}/confirm-receipt`, {}, token),
  demoPay: (id: string) => post<Order>(`/orders/${id}/demo-pay`, {}),
  stripeSession: (orderId: string) =>
    post<{ status: string; url?: string; message?: string }>("/payments/stripe/session", { orderId }),
  paddleCheckout: (orderId: string) =>
    post<{ status: string; transactionId?: string; message?: string }>("/payments/paddle/checkout", {
      orderId,
    }),

  /* auth */
  signup: (body: unknown) => post<{ token: string; user: AuthUser; mode: string }>("/auth/signup", body),
  login: (body: unknown) => post<{ token: string; user: AuthUser; mode: string }>("/auth/login", body),
  me: (token: string) => get<{ user: AuthUser; mode: string }>("/auth/me", token),

  /* buyer account */
  wishlist: (token: string) => get<Product[]>("/account/wishlist", token),
  addWishlist: (token: string, productId: string) =>
    post<{ added: boolean }>(`/account/wishlist/${productId}`, {}, token),
  removeWishlist: (token: string, productId: string) =>
    del<{ removed: boolean }>(`/account/wishlist/${productId}`, token),
  myReviews: (token: string) => get<Array<Review & { productTitle: string }>>("/account/reviews", token),
  createReview: (token: string, body: unknown) => post<Review>("/account/reviews", body, token),
  myDisputes: (token: string) => get<Dispute[]>("/account/disputes", token),
  createDispute: (token: string, body: unknown) => post<Dispute>("/account/disputes", body, token),

  /* seller center */
  myShop: (token: string) => get<Shop>("/seller/shop", token),
  createShop: (token: string, body: unknown) => post<Shop>("/seller/shop", body, token),
  updateShop: (token: string, body: unknown) => patch<Shop>("/seller/shop", body, token),
  sellerDashboard: (token: string) => get<SellerStats>("/seller/dashboard", token),
  sellerProducts: (token: string) => get<Product[]>("/seller/products", token),
  createProduct: (token: string, body: unknown) => post<Product>("/seller/products", body, token),
  updateProduct: (token: string, id: string, body: unknown) =>
    patch<Product>(`/seller/products/${id}`, body, token),
  deleteProduct: (token: string, id: string) => del<{ deleted: boolean }>(`/seller/products/${id}`, token),
  listingAssist: (token: string, body: unknown) =>
    post<ListingAssistResult>("/seller/ai/listing-assist", body, token),
  sellerOrders: (token: string) => get<SellerSubOrder[]>("/seller/orders", token),
  setSubOrderStatus: (token: string, subId: string, status: string, trackingNote?: string) =>
    patch<SubOrder>(`/seller/orders/${subId}/status`, { status, trackingNote }, token),
  sellerCoupons: (token: string) => get<Coupon[]>("/seller/coupons", token),
  createCoupon: (token: string, body: unknown) => post<Coupon>("/seller/coupons", body, token),
  deleteCoupon: (token: string, id: string) => del<{ deleted: boolean }>(`/seller/coupons/${id}`, token),
  earnings: (token: string) => get<EarningsInfo>("/seller/earnings", token),
  requestPayout: (token: string) => post<Payout>("/seller/payouts/request", {}, token),

  /* platform admin */
  platformStats: (token: string) => get<PlatformStats>("/platform/stats", token),
  platformShops: (token: string) => get<AdminShopSummary[]>("/platform/shops", token),
  setShopStatus: (token: string, id: string, status: string) =>
    patch<Shop>(`/platform/shops/${id}/status`, { status }, token),
  platformProducts: (token: string) => get<Product[]>("/platform/products", token),
  setProductStatus: (token: string, id: string, status: string) =>
    patch<Product>(`/platform/products/${id}/status`, { status }, token),
  platformOrders: (token: string) => get<Order[]>("/platform/orders", token),
  platformDisputes: (token: string) => get<Dispute[]>("/platform/disputes", token),
  resolveDispute: (token: string, id: string, status: string, resolutionNote?: string) =>
    patch<Dispute>(`/platform/disputes/${id}/resolve`, { status, resolutionNote }, token),
  platformPayouts: (token: string) => get<AdminPayout[]>("/platform/payouts", token),
  payoutPaid: (token: string, id: string) => patch<Payout>(`/platform/payouts/${id}/paid`, {}, token),
  platformSettings: (token: string, body: { commissionRate?: number; codFeeCents?: number }) =>
    patch<{ commissionRate: number; codFeeCents: number }>("/platform/settings", body, token),
};
