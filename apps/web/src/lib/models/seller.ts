import type { Coupon, EarningsInfo, Payout, SellerStats } from "@ai-store/shared";
import { mapProduct, mapShop, type ProductView, type ShopView } from "./catalog";
import { formatDateLabel, formatMoney } from "./format";
import { mapSubOrder, type SubOrderView } from "./orders";

export type CouponView = Coupon & {
  expiresAtLabel: string;
  createdAtLabel: string;
};

export type PayoutView = Payout & {
  amountLabel: string;
  createdAtLabel: string;
};

export type SellerStatsView = Omit<SellerStats, "shop" | "recentSubOrders" | "topProducts"> & {
  shop: ShopView;
  recentSubOrders: SubOrderView[];
  topProducts: ProductView[];
  salesLabel: string;
  earningsLabel: string;
  commissionLabel: string;
};

export type EarningsView = Omit<EarningsInfo, "shop" | "payouts"> & {
  shop: ShopView;
  payouts: PayoutView[];
  balanceLabel: string;
  pendingLabel: string;
  totalEarningsLabel: string;
  totalCommissionLabel: string;
};

export function mapCoupon(coupon: Coupon): CouponView {
  return {
    ...coupon,
    shopName: coupon.shopName ?? null,
    description: coupon.description ?? "",
    expiresAt: coupon.expiresAt ?? null,
    expiresAtLabel: formatDateLabel(coupon.expiresAt),
    createdAtLabel: formatDateLabel(coupon.createdAt),
  };
}

export function mapPayout(payout: Payout): PayoutView {
  return {
    ...payout,
    note: payout.note ?? "",
    amountLabel: formatMoney(payout.amountCents),
    createdAtLabel: formatDateLabel(payout.createdAt),
  };
}

export function mapSellerStats(stats: SellerStats): SellerStatsView {
  return {
    ...stats,
    shop: mapShop(stats.shop),
    recentSubOrders: (stats.recentSubOrders ?? []).map(mapSubOrder),
    topProducts: (stats.topProducts ?? []).map(mapProduct),
    salesLabel: formatMoney(stats.salesCents),
    earningsLabel: formatMoney(stats.earningsCents),
    commissionLabel: formatMoney(stats.commissionCents),
  };
}

export function mapEarnings(earnings: EarningsInfo): EarningsView {
  return {
    ...earnings,
    shop: mapShop(earnings.shop),
    payouts: (earnings.payouts ?? []).map(mapPayout),
    balanceLabel: formatMoney(earnings.balanceCents),
    pendingLabel: formatMoney(earnings.pendingCents),
    totalEarningsLabel: formatMoney(earnings.totalEarningsCents),
    totalCommissionLabel: formatMoney(earnings.totalCommissionCents),
  };
}
