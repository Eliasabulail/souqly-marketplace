/**
 * TanStack Query key factory — single source of truth for cache keys.
 * Convention: [domain, ...params]. Invalidate by domain prefix,
 * e.g. queryClient.invalidateQueries({ queryKey: queryKeys.sellerProducts() })
 * also matches the token-scoped variant below.
 */
export const queryKeys = {
  categories: () => ["categories"] as const,
  shops: () => ["shops"] as const,
  products: (query: unknown) => ["products", query] as const,
  product: (slug: string) => ["product", slug] as const,
  paymentMethods: () => ["payment-methods"] as const,

  myShop: (token?: string | null) => (token ? (["my-shop", token] as const) : (["my-shop"] as const)),
  myOrders: (token?: string | null) => (token ? (["my-orders", token] as const) : (["my-orders"] as const)),
  wishlist: (token?: string | null) => (token ? (["wishlist", token] as const) : (["wishlist"] as const)),
  myReviews: (token?: string | null) =>
    token ? (["my-reviews", token] as const) : (["my-reviews"] as const),
  myDisputes: (token?: string | null) =>
    token ? (["my-disputes", token] as const) : (["my-disputes"] as const),

  sellerDashboard: (token?: string | null) =>
    token ? (["seller-dashboard", token] as const) : (["seller-dashboard"] as const),
  sellerProducts: (token?: string | null) =>
    token ? (["seller-products", token] as const) : (["seller-products"] as const),
  sellerOrders: (token?: string | null) =>
    token ? (["seller-orders", token] as const) : (["seller-orders"] as const),
  sellerCoupons: (token?: string | null) =>
    token ? (["seller-coupons", token] as const) : (["seller-coupons"] as const),
  sellerEarnings: (token?: string | null) =>
    token ? (["seller-earnings", token] as const) : (["seller-earnings"] as const),

  platformStats: (token?: string | null) =>
    token ? (["platform-stats", token] as const) : (["platform-stats"] as const),
  platformShops: (token?: string | null) =>
    token ? (["platform-shops", token] as const) : (["platform-shops"] as const),
  platformProducts: (token?: string | null) =>
    token ? (["platform-products", token] as const) : (["platform-products"] as const),
  platformOrders: (token?: string | null) =>
    token ? (["platform-orders", token] as const) : (["platform-orders"] as const),
  platformDisputes: (token?: string | null) =>
    token ? (["platform-disputes", token] as const) : (["platform-disputes"] as const),
  platformPayouts: (token?: string | null) =>
    token ? (["platform-payouts", token] as const) : (["platform-payouts"] as const),
} as const;
