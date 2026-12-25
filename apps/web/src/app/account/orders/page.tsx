"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { formatPrice, type SubOrder } from "@ai-store/shared";
import { EmptyState, StatusBadge, inputCls } from "@/components/ui";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

const FLOW = ["pending_confirmation", "confirmed", "shipped", "delivered_paid"];
const FLOW_PREPAID = ["pending_payment", "paid", "shipped", "delivered", "completed"];

function Progress({ sub }: { sub: SubOrder }) {
  const steps =
    sub.paymentMethod === "cod"
      ? FLOW
      : sub.isDigital
        ? ["pending_payment", "paid", "delivered"]
        : FLOW_PREPAID;
  const idx = steps.indexOf(sub.status);
  if (idx === -1) return null;
  return (
    <div className="mt-3 flex items-center gap-1">
      {steps.map((step, i) => (
        <div key={step} className="flex flex-1 items-center gap-1">
          <div className={`h-2 flex-1 rounded-full ${i <= idx ? "bg-emerald-500" : "bg-neutral-200"}`} />
        </div>
      ))}
      <span className="ml-2 text-xs capitalize text-neutral-500">{sub.status.replaceAll("_", " ")}</span>
    </div>
  );
}

export default function OrdersPage() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [disputeFor, setDisputeFor] = useState<string | null>(null);
  const [disputeForm, setDisputeForm] = useState({ reason: "", description: "" });
  const [notice, setNotice] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: queryKeys.myOrders(token),
    queryFn: () => ordersAdapter.myOrders(token!),
    enabled: Boolean(token),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.myOrders() });
  const cancel = useMutation({
    mutationFn: (id: string) => ordersAdapter.cancelOrder(token!, id),
    onSuccess: () => {
      setNotice("Order cancelled.");
      refresh();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Cancel failed."),
  });
  const confirmReceipt = useMutation({
    mutationFn: (subId: string) => ordersAdapter.confirmReceipt(token!, subId),
    onSuccess: () => {
      setNotice("Thanks — receipt confirmed.");
      refresh();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Failed."),
  });
  const dispute = useMutation({
    mutationFn: () => accountAdapter.createDispute(token!, { subOrderId: disputeFor, ...disputeForm }),
    onSuccess: () => {
      setNotice("Dispute opened. The platform team will review it with an AI summary.");
      setDisputeFor(null);
      setDisputeForm({ reason: "", description: "" });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Could not open dispute."),
  });

  if (orders.isLoading) return <p className="py-10 text-center text-neutral-500">Loading orders…</p>;
  if (!orders.data?.length) {
    return (
      <EmptyState emoji="📦" title="No orders yet">
        <p>Your multi-seller orders will appear here with per-shop tracking.</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Start shopping
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-5">
      {notice && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {orders.data.map((order) => (
        <article key={order.id} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-extrabold">Order {order.id}</p>
              <p className="text-sm text-neutral-500">
                {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                {order.paymentMethod === "cod"
                  ? "💵 Cash on Delivery"
                  : order.paymentMethod === "paddle"
                    ? "💳 Paddle"
                    : "💳 Stripe"}{" "}
                · {order.itemsCount} item(s)
                {order.couponCode ? ` · Coupon ${order.couponCode}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-lg font-extrabold">{formatPrice(order.totalCents)}</span>
              <StatusBadge status={order.status} />
            </div>
          </div>
          {order.codDetails && (
            <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
              💵 Pay {formatPrice(order.totalCents)} cash on delivery to {order.codDetails.name},{" "}
              {order.codDetails.address}, {order.codDetails.city} ({order.codDetails.phone})
            </p>
          )}

          <div className="mt-4 space-y-4">
            {order.subOrders.map((sub) => (
              <section key={sub.id} className="rounded-2xl bg-neutral-50 p-4 ring-1 ring-black/5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/shop/${sub.shopSlug}`} className="font-bold hover:underline">
                    🏪 {sub.shopName}
                  </Link>
                  <StatusBadge status={sub.status} />
                </div>
                <ul className="mt-2 space-y-1 text-sm">
                  {sub.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {i.emoji} {i.title} × {i.quantity}
                        {Object.entries(i.personalization)
                          .filter(([, v]) => v)
                          .map(([k, v]) => (
                            <span key={k} className="text-neutral-500">
                              {" "}
                              · {k}: {v}
                            </span>
                          ))}
                      </span>
                      <span className="font-medium">{formatPrice(i.priceCents * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                {sub.trackingNote && <p className="mt-1.5 text-xs text-neutral-500">🚚 {sub.trackingNote}</p>}
                <Progress sub={sub} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {sub.status === "delivered" && sub.paymentMethod !== "cod" && (
                    <button
                      onClick={() => confirmReceipt.mutate(sub.id)}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Confirm receipt
                    </button>
                  )}
                  {["delivered", "delivered_paid", "completed", "shipped"].includes(sub.status) && (
                    <button
                      onClick={() => setDisputeFor(disputeFor === sub.id ? null : sub.id)}
                      className="rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 ring-neutral-300 hover:bg-white"
                    >
                      ⚖️ Open dispute
                    </button>
                  )}
                </div>
                {disputeFor === sub.id && (
                  <form
                    className="mt-3 space-y-2 rounded-xl bg-white p-3 ring-1 ring-black/5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      dispute.mutate();
                    }}
                  >
                    <input
                      className={inputCls}
                      placeholder="Reason (e.g. Item arrived damaged)"
                      required
                      value={disputeForm.reason}
                      onChange={(e) => setDisputeForm({ ...disputeForm, reason: e.target.value })}
                    />
                    <textarea
                      className={inputCls}
                      rows={3}
                      placeholder="Describe the problem…"
                      required
                      value={disputeForm.description}
                      onChange={(e) => setDisputeForm({ ...disputeForm, description: e.target.value })}
                    />
                    <button
                      disabled={dispute.isPending}
                      className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-50"
                    >
                      Submit dispute
                    </button>
                  </form>
                )}
              </section>
            ))}
          </div>

          {["pending_confirmation", "pending_payment"].includes(order.status) && (
            <button
              onClick={() => cancel.mutate(order.id)}
              className="mt-4 text-sm font-semibold text-red-600 hover:underline"
            >
              Cancel order
            </button>
          )}
        </article>
      ))}
    </div>
  );
}
