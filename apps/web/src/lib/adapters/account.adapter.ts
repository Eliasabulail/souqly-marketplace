import type { Dispute, Product, Review } from "@ai-store/shared";
import { httpDelete, httpGet, httpPost } from "../http";
import { mapAccountReview, mapDispute, type AccountReviewView, type DisputeView } from "../models/account";
import { mapProduct, mapReview, type ProductView, type ReviewView } from "../models/catalog";

export const accountAdapter = {
  wishlist: async (token: string): Promise<ProductView[]> =>
    (await httpGet<Product[]>("/account/wishlist", token)).map(mapProduct),
  addWishlist: (token: string, productId: string) =>
    httpPost<{ added: boolean }>(`/account/wishlist/${encodeURIComponent(productId)}`, {}, token),
  removeWishlist: (token: string, productId: string) =>
    httpDelete<{ removed: boolean }>(`/account/wishlist/${encodeURIComponent(productId)}`, token),
  myReviews: async (token: string): Promise<AccountReviewView[]> =>
    (await httpGet<Array<Review & { productTitle: string }>>("/account/reviews", token)).map(
      mapAccountReview,
    ),
  createReview: async (token: string, body: unknown): Promise<ReviewView> =>
    mapReview(await httpPost<Review>("/account/reviews", body, token)),
  myDisputes: async (token: string): Promise<DisputeView[]> =>
    (await httpGet<Dispute[]>("/account/disputes", token)).map(mapDispute),
  createDispute: async (token: string, body: unknown): Promise<DisputeView> =>
    mapDispute(await httpPost<Dispute>("/account/disputes", body, token)),
};
