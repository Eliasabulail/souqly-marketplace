"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { formatPrice } from "@ai-store/shared";
import { ProductImage, StatusBadge } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerDashboard() {
  const token = useAuth((s) => s.token);
  const stats = useQuery({
    queryKey: queryKeys.sellerDashboard(token),
    queryFn: () => sellerAdapter.dashboard(token!),
    enabled: Boolean(token),
  });
  if (stats.isLoading) return <p className="py-10 text-center text-neutral-500">Loading dashboard…</p>;
  if (stats.isError || !stats.data) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-black/5">
        <p className="font-bold">No shop yet</p>
        <Link
          href="/sell"
          className="mt-3 inline-block rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Create your shop
        </Link>
      </div>
    );
  }
  const s = stats.data;
  const cards = [
    { label: "Sales (after discounts)", value: formatPrice(s.salesCents), icon: "🧾" },
    {
      label: `Your earnings (after ${Math.round(s.commissionRate * 100)}% commission)`,
      value: formatPrice(s.earningsCents),
      icon: "💰",
    },
    { label: "Platform commission", value: formatPrice(s.commissionCents), icon: "🏛️" },
    { label: "Orders to handle", value: String(s.pendingOrders), icon: "📦" },
    { label: "Products listed", value: String(s.productsCount), icon: "🛍️" },
    { label: "Shop rating", value: s.shop.rating ? `${s.shop.rating}★` : "—", icon: "⭐" },
  ];
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
            <p className="text-xl sm:text-2xl">{c.icon}</p>
            <p className="mt-1 truncate text-xl font-extrabold sm:text-2xl">{c.value}</p>
            <p className="text-xs text-neutral-500 sm:text-sm">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-extrabold">Recent orders</h2>
            <Link href="/seller/orders" className="text-sm font-semibold text-brand-700 hover:underline">
              Manage →
            </Link>
          </div>
          {s.recentSubOrders.length === 0 && <p className="text-sm text-neutral-500">No orders yet.</p>}
          <ul className="space-y-3">
            {s.recentSubOrders.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-3 last:border-0"
              >
                <div className="min-w-0">
                  <p className="line-clamp-1 text-sm font-medium">
                    {sub.items.map((i) => `${i.emoji} ${i.title} ×${i.quantity}`).join(", ")}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {sub.paymentMethod === "cod"
                      ? "💵 COD"
                      : sub.paymentMethod === "paddle"
                        ? "💳 Paddle"
                        : "💳 Stripe"}{" "}
                    · {new Date(sub.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold">{formatPrice(sub.sellerEarningsCents)}</p>
                  <StatusBadge status={sub.status} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-extrabold">Top products</h2>
            <Link
              href="/seller/products/new"
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              + Add product
            </Link>
          </div>
          {s.topProducts.length === 0 && (
            <p className="text-sm text-neutral-500">
              No products yet — add your first with the AI listing assistant.
            </p>
          )}
          <ul className="space-y-3">
            {s.topProducts.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 border-b border-neutral-100 pb-3 last:border-0"
              >
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={p.title}
                  className="h-11 w-11 shrink-0 rounded-xl"
                  emojiClassName="text-2xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-neutral-500">
                    {p.soldCount.toLocaleString()} sold · {p.stock} in stock
                  </p>
                </div>
                <p className="font-bold">{formatPrice(p.priceCents)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-2xl bg-brand-50 p-4 text-sm text-brand-700">
            🤖 Tip: products with clear keywords in the title get found by the AI shopping agent more often.
          </div>
        </section>
      </div>
    </div>
  );
}
