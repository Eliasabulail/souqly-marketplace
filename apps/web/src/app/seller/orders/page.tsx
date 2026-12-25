"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatPrice, type SubOrder } from "@ai-store/shared";
import { EmptyState, StatusBadge } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import type { SellerSubOrderView } from "@/lib/models/orders";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

function actionsFor(sub: SubOrder): Array<{ status: string; label: string; primary?: boolean }> {
  if (sub.paymentMethod === "cod") {
    switch (sub.status) {
      case "pending_confirmation":
        return [
          { status: "confirmed", label: "✅ Confirm COD order", primary: true },
          { status: "cancelled", label: "Cancel" },
        ];
      case "confirmed":
        return [
          { status: "shipped", label: "🚚 Mark shipped", primary: true },
          { status: "cancelled", label: "Cancel" },
        ];
      case "shipped":
        return [
          { status: "delivered_paid", label: "💵 Delivered & cash collected", primary: true },
          { status: "refused", label: "Buyer refused" },
        ];
      default:
        return [];
    }
  }
  switch (sub.status) {
    case "paid":
      return sub.isDigital ? [] : [{ status: "shipped", label: "🚚 Mark shipped", primary: true }];
    case "shipped":
      return [{ status: "delivered", label: "📬 Mark delivered", primary: true }];
    default:
      return [];
  }
}

export default function SellerOrdersPage() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: queryKeys.sellerOrders(token),
    queryFn: () => sellerAdapter.orders(token!),
    enabled: Boolean(token),
  });
  const setStatus = useMutation({
    mutationFn: ({ subId, status }: { subId: string; status: string }) =>
      sellerAdapter.setSubOrderStatus(token!, subId, status),
    onSuccess: (sub) => {
      setNotice(
        sub.status === "delivered_paid"
          ? `💵 Cash collected — ${formatPrice(sub.sellerEarningsCents)} earnings credited to your balance.`
          : `Order ${sub.id} is now ${sub.status.replaceAll("_", " ")}.`,
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerOrders() });
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerDashboard() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Status update failed."),
  });

  if (orders.isLoading) return <p className="py-10 text-center text-neutral-500">Loading orders…</p>;
  const all = orders.data ?? [];
  const shown = all.filter((o: SellerSubOrderView) =>
    filter === "all" ? true : filter === "todo" ? actionsFor(o).length > 0 : o.paymentMethod === filter,
  );

  return (
    <div>
      <div className="no-scrollbar -mx-4 mb-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {[
          { value: "all", label: "All orders" },
          { value: "todo", label: "⏳ Needs action" },
          { value: "cod", label: "💵 COD" },
          { value: "stripe", label: "💳 Stripe" },
          { value: "paddle", label: "💳 Paddle" },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2 ${
              filter === f.value
                ? "bg-brand-600 text-white ring-brand-600"
                : "bg-white ring-neutral-300 hover:bg-neutral-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {notice && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {shown.length === 0 && (
        <EmptyState emoji="📦" title="No orders here">
          <p>Orders for your shop will appear here. COD orders need your confirmation before shipping.</p>
        </EmptyState>
      )}
      <div className="space-y-4">
        {shown.map((sub) => (
          <article key={sub.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-extrabold">
                  {sub.paymentMethod === "cod"
                    ? "💵 COD"
                    : sub.paymentMethod === "paddle"
                      ? "💳 Paddle"
                      : "💳 Stripe"}{" "}
                  · {sub.id}
                </p>
                <p className="text-sm text-neutral-500">
                  Buyer {sub.buyerEmail} · {new Date(sub.createdAt).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={sub.status} />
            </div>
            <ul className="mt-3 space-y-1 text-sm">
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
            {sub.codDetails && (
              <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                💵 Deliver to {sub.codDetails.name}, {sub.codDetails.address}, {sub.codDetails.city} · 📞{" "}
                {sub.codDetails.phone}
              </p>
            )}
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-neutral-500">Subtotal</dt>
                <dd className="font-bold">{formatPrice(sub.subtotalCents)}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Shipping</dt>
                <dd className="font-bold">{formatPrice(sub.shippingCents)}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">Commission ({Math.round(sub.commissionRate * 100)}%)</dt>
                <dd className="font-bold text-red-600">−{formatPrice(sub.commissionCents)}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">You earn</dt>
                <dd className="font-bold text-emerald-700">{formatPrice(sub.sellerEarningsCents)}</dd>
              </div>
            </dl>
            {sub.paymentMethod === "cod" &&
              !["delivered_paid", "refused", "cancelled"].includes(sub.status) && (
                <p className="mt-2 text-xs text-neutral-500">
                  Earnings are credited only after you mark the parcel delivered & cash collected.
                </p>
              )}
            <div className="mt-4 flex flex-wrap gap-2">
              {actionsFor(sub).map((a) => (
                <button
                  key={a.status}
                  disabled={setStatus.isPending}
                  onClick={() => setStatus.mutate({ subId: sub.id, status: a.status })}
                  className={
                    a.primary
                      ? "min-h-[44px] flex-1 rounded-xl bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50 sm:flex-none"
                      : "min-h-[44px] flex-1 rounded-xl px-4 py-2.5 font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50 disabled:opacity-50 sm:flex-none"
                  }
                >
                  {a.label}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
