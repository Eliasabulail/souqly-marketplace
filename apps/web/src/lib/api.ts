/**
 * Compatibility barrel. Data access lives in lib/adapters/* over
 * lib/http.ts; new code should import the domain adapter directly.
 */
export { accountAdapter } from "./adapters/account.adapter";
export { authAdapter } from "./adapters/auth.adapter";
export { catalogAdapter } from "./adapters/catalog.adapter";
export { streamChat } from "./adapters/chat.adapter";
export { ordersAdapter } from "./adapters/orders.adapter";
export { platformAdapter } from "./adapters/platform.adapter";
export { sellerAdapter } from "./adapters/seller.adapter";
export { API_URL, HttpError } from "./http";
export type { ProductDetailView, ProductQuery } from "./models/catalog";
export type { SellerSubOrderView } from "./models/orders";
