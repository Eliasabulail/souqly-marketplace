import type {
  AdminShopSummary,
  Dispute,
  Order,
  Payout,
  PlatformStats,
  Product,
  Shop,
} from "@ai-store/shared";
import { httpGet, httpPatch } from "../http";
import { mapDispute, type DisputeView } from "../models/account";
import { mapProduct, mapShop, type ProductView, type ShopView } from "../models/catalog";
import { mapOrder, type OrderView } from "../models/orders";
import {
  mapAdminPayout,
  mapAdminShop,
  mapPlatformStats,
  type AdminPayoutView,
  type AdminShopView,
  type PlatformStatsView,
} from "../models/platform";
import { mapPayout, type PayoutView } from "../models/seller";

export const platformAdapter = {
  stats: async (token: string): Promise<PlatformStatsView> =>
    mapPlatformStats(await httpGet<PlatformStats>("/platform/stats", token)),
  shops: async (token: string): Promise<AdminShopView[]> =>
    (await httpGet<AdminShopSummary[]>("/platform/shops", token)).map(mapAdminShop),
  setShopStatus: async (token: string, id: string, status: string): Promise<ShopView> =>
    mapShop(await httpPatch<Shop>(`/platform/shops/${encodeURIComponent(id)}/status`, { status }, token)),
  products: async (token: string): Promise<ProductView[]> =>
    (await httpGet<Product[]>("/platform/products", token)).map(mapProduct),
  setProductStatus: async (token: string, id: string, status: string): Promise<ProductView> =>
    mapProduct(
      await httpPatch<Product>(`/platform/products/${encodeURIComponent(id)}/status`, { status }, token),
    ),
  orders: async (token: string): Promise<OrderView[]> =>
    (await httpGet<Order[]>("/platform/orders", token)).map(mapOrder),
  disputes: async (token: string): Promise<DisputeView[]> =>
    (await httpGet<Dispute[]>("/platform/disputes", token)).map(mapDispute),
  resolveDispute: async (
    token: string,
    id: string,
    status: string,
    resolutionNote?: string,
  ): Promise<DisputeView> =>
    mapDispute(
      await httpPatch<Dispute>(
        `/platform/disputes/${encodeURIComponent(id)}/resolve`,
        { status, resolutionNote },
        token,
      ),
    ),
  payouts: async (token: string): Promise<AdminPayoutView[]> =>
    (await httpGet<Array<Payout & { shopName: string }>>("/platform/payouts", token)).map(mapAdminPayout),
  payoutPaid: async (token: string, id: string): Promise<PayoutView> =>
    mapPayout(await httpPatch<Payout>(`/platform/payouts/${encodeURIComponent(id)}/paid`, {}, token)),
  settings: (token: string, body: { commissionRate?: number; codFeeCents?: number }) =>
    httpPatch<{ commissionRate: number; codFeeCents: number }>("/platform/settings", body, token),
};
