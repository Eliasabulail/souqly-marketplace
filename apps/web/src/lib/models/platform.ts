import type { AdminShopSummary, Payout, PlatformStats } from "@ai-store/shared";
import { formatCountLabel, formatMoney } from "./format";
import { mapPayout, type PayoutView } from "./seller";

export type AdminShopView = AdminShopSummary & {
  revenueLabel: string;
  commissionLabel: string;
  salesCountLabel: string;
};

export type AdminPayoutView = PayoutView & { shopName: string };

export type PlatformStatsView = PlatformStats & {
  gmvLabel: string;
  commissionLabel: string;
  codFeeLabel: string;
};

export function mapAdminShop(shop: AdminShopSummary): AdminShopView {
  return {
    ...shop,
    tagline: shop.tagline ?? "",
    revenueLabel: formatMoney(shop.revenueCents),
    commissionLabel: formatMoney(shop.commissionCents),
    salesCountLabel: formatCountLabel(shop.salesCount ?? 0),
  };
}

export function mapAdminPayout(payout: Payout & { shopName: string }): AdminPayoutView {
  return { ...mapPayout(payout), shopName: payout.shopName ?? "" };
}

export function mapPlatformStats(stats: PlatformStats): PlatformStatsView {
  return {
    ...stats,
    gmvLabel: formatMoney(stats.gmvCents),
    commissionLabel: formatMoney(stats.commissionCents),
    codFeeLabel: formatMoney(stats.codFeeCents),
  };
}
