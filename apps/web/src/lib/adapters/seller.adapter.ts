import type {
  Coupon,
  EarningsInfo,
  ListingAssistResult,
  Order,
  Payout,
  Product,
  SellerStats,
  Shop,
  SubOrder,
} from "@ai-store/shared";
import { httpDelete, httpGet, httpPatch, httpPost } from "../http";
import { mapProduct, mapShop, type ProductView, type ShopView } from "../models/catalog";
import { mapSellerSubOrder, mapSubOrder, type SellerSubOrderView, type SubOrderView } from "../models/orders";
import {
  mapCoupon,
  mapEarnings,
  mapPayout,
  mapSellerStats,
  type CouponView,
  type EarningsView,
  type PayoutView,
  type SellerStatsView,
} from "../models/seller";

export const sellerAdapter = {
  myShop: async (token: string): Promise<ShopView> => mapShop(await httpGet<Shop>("/seller/shop", token)),
  createShop: async (token: string, body: unknown): Promise<ShopView> =>
    mapShop(await httpPost<Shop>("/seller/shop", body, token)),
  updateShop: async (token: string, body: unknown): Promise<ShopView> =>
    mapShop(await httpPatch<Shop>("/seller/shop", body, token)),
  dashboard: async (token: string): Promise<SellerStatsView> =>
    mapSellerStats(await httpGet<SellerStats>("/seller/dashboard", token)),
  products: async (token: string): Promise<ProductView[]> =>
    (await httpGet<Product[]>("/seller/products", token)).map(mapProduct),
  createProduct: async (token: string, body: unknown): Promise<ProductView> =>
    mapProduct(await httpPost<Product>("/seller/products", body, token)),
  updateProduct: async (token: string, id: string, body: unknown): Promise<ProductView> =>
    mapProduct(await httpPatch<Product>(`/seller/products/${encodeURIComponent(id)}`, body, token)),
  deleteProduct: (token: string, id: string) =>
    httpDelete<{ deleted: boolean }>(`/seller/products/${encodeURIComponent(id)}`, token),
  listingAssist: (token: string, body: unknown) =>
    httpPost<ListingAssistResult>("/seller/ai/listing-assist", body, token),
  orders: async (token: string): Promise<SellerSubOrderView[]> =>
    (
      await httpGet<Array<SubOrder & { buyerEmail: string; codDetails: Order["codDetails"] }>>(
        "/seller/orders",
        token,
      )
    ).map(mapSellerSubOrder),
  setSubOrderStatus: async (
    token: string,
    subId: string,
    status: string,
    trackingNote?: string,
  ): Promise<SubOrderView> =>
    mapSubOrder(
      await httpPatch<SubOrder>(
        `/seller/orders/${encodeURIComponent(subId)}/status`,
        { status, trackingNote },
        token,
      ),
    ),
  coupons: async (token: string): Promise<CouponView[]> =>
    (await httpGet<Coupon[]>("/seller/coupons", token)).map(mapCoupon),
  createCoupon: async (token: string, body: unknown): Promise<CouponView> =>
    mapCoupon(await httpPost<Coupon>("/seller/coupons", body, token)),
  deleteCoupon: (token: string, id: string) =>
    httpDelete<{ deleted: boolean }>(`/seller/coupons/${encodeURIComponent(id)}`, token),
  earnings: async (token: string): Promise<EarningsView> =>
    mapEarnings(await httpGet<EarningsInfo>("/seller/earnings", token)),
  requestPayout: async (token: string): Promise<PayoutView> =>
    mapPayout(await httpPost<Payout>("/seller/payouts/request", {}, token)),
};
