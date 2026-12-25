import type { Order, PaymentMethodsInfo, SubOrder } from "@ai-store/shared";
import { httpGet, httpPatch, httpPost } from "../http";
import { mapOrder, mapSubOrder, type OrderView, type SubOrderView } from "../models/orders";

export const ordersAdapter = {
  paymentMethods: () => httpGet<PaymentMethodsInfo>("/payments/methods"),
  createOrder: async (body: unknown, token?: string | null): Promise<OrderView> =>
    mapOrder(await httpPost<Order>("/orders", body, token)),
  myOrders: async (token: string): Promise<OrderView[]> =>
    (await httpGet<Order[]>("/orders/mine", token)).map(mapOrder),
  order: async (id: string, token?: string | null, email?: string): Promise<OrderView> =>
    mapOrder(
      await httpGet<Order>(
        `/orders/${encodeURIComponent(id)}${email ? `?email=${encodeURIComponent(email)}` : ""}`,
        token,
      ),
    ),
  cancelOrder: async (token: string, id: string): Promise<OrderView> =>
    mapOrder(await httpPatch<Order>(`/orders/${encodeURIComponent(id)}/cancel`, {}, token)),
  confirmReceipt: async (token: string, subId: string): Promise<SubOrderView> =>
    mapSubOrder(
      await httpPatch<SubOrder>(`/orders/sub/${encodeURIComponent(subId)}/confirm-receipt`, {}, token),
    ),
  demoPay: async (id: string): Promise<OrderView> =>
    mapOrder(await httpPost<Order>(`/orders/${encodeURIComponent(id)}/demo-pay`, {})),
  stripeSession: (orderId: string) =>
    httpPost<{ status: string; url?: string; message?: string }>("/payments/stripe/session", {
      orderId,
    }),
  paddleCheckout: (orderId: string) =>
    httpPost<{ status: string; transactionId?: string; message?: string }>("/payments/paddle/checkout", {
      orderId,
    }),
};
