import type { Order, SubOrder } from "@ai-store/shared";
import { formatDateLabel, formatMoney } from "./format";

export type SubOrderView = SubOrder & {
  subtotalLabel: string;
  shippingLabel: string;
  discountLabel: string;
  commissionLabel: string;
  sellerEarningsLabel: string;
  createdAtLabel: string;
};

export type OrderView = Omit<Order, "subOrders"> & {
  subOrders: SubOrderView[];
  totalLabel: string;
  codFeeLabel: string;
  createdAtLabel: string;
};

export type SellerSubOrderView = SubOrderView & {
  buyerEmail: string;
  codDetails: Order["codDetails"];
};

export function mapSubOrder(subOrder: SubOrder): SubOrderView {
  return {
    ...subOrder,
    items: subOrder.items ?? [],
    subtotalLabel: formatMoney(subOrder.subtotalCents),
    shippingLabel: formatMoney(subOrder.shippingCents ?? 0),
    discountLabel: formatMoney(subOrder.discountCents ?? 0),
    commissionLabel: formatMoney(subOrder.commissionCents),
    sellerEarningsLabel: formatMoney(subOrder.sellerEarningsCents),
    createdAtLabel: formatDateLabel(subOrder.createdAt),
  };
}

export function mapSellerSubOrder(
  subOrder: SubOrder & { buyerEmail: string; codDetails: Order["codDetails"] },
): SellerSubOrderView {
  return {
    ...mapSubOrder(subOrder),
    buyerEmail: subOrder.buyerEmail,
    codDetails: subOrder.codDetails ?? null,
  };
}

export function mapOrder(order: Order): OrderView {
  return {
    ...order,
    couponCode: order.couponCode ?? null,
    codDetails: order.codDetails ?? null,
    subOrders: (order.subOrders ?? []).map(mapSubOrder),
    totalLabel: formatMoney(order.totalCents),
    codFeeLabel: formatMoney(order.codFeeCents ?? 0),
    createdAtLabel: formatDateLabel(order.createdAt),
  };
}
