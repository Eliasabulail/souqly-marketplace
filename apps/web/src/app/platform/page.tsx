"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@ai-store/shared";
import { ProductImage, RequireLogin, StatusBadge, inputCls, labelCls } from "@/components/ui";
import { platformAdapter } from "@/lib/adapters/platform.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

const TABS = ["Overview", "Shops", "Products", "Orders", "Disputes", "Payouts", "Settings"] as const;

export default function PlatformPage() {
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [settings, setSettings] = useState({ commissionPercent: "", codFeeUsd: "" });

  const isAdmin = Boolean(user?.roles.includes("admin"));
  const stats = useQuery({
    queryKey: queryKeys.platformStats(token),
    queryFn: () => platformAdapter.stats(token!),
    enabled: Boolean(token && isAdmin),
  });
  const shops = useQuery({
    queryKey: queryKeys.platformShops(token),
    queryFn: () => platformAdapter.shops(token!),
    enabled: Boolean(token && isAdmin && tab === "Shops"),
  });
  const products = useQuery({
    queryKey: queryKeys.platformProducts(token),
    queryFn: () => platformAdapter.products(token!),
    enabled: Boolean(token && isAdmin && tab === "Products"),
  });
  const orders = useQuery({
    queryKey: queryKeys.platformOrders(token),
    queryFn: () => platformAdapter.orders(token!),
    enabled: Boolean(token && isAdmin && tab === "Orders"),
  });
  const disputes = useQuery({
    queryKey: queryKeys.platformDisputes(token),
    queryFn: () => platformAdapter.disputes(token!),
    enabled: Boolean(token && isAdmin && tab === "Disputes"),
  });
  const payouts = useQuery({
    queryKey: queryKeys.platformPayouts(token),
    queryFn: () => platformAdapter.payouts(token!),
    enabled: Boolean(token && isAdmin && tab === "Payouts"),
  });

  const invalidate = () => {
    for (const key of [
      queryKeys.platformStats(),
      queryKeys.platformShops(),
      queryKeys.platformProducts(),
      queryKeys.platformOrders(),
      queryKeys.platformDisputes(),
      queryKeys.platformPayouts(),
    ]) {
      void queryClient.invalidateQueries({ queryKey: key });
    }
  };
  const shopStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      platformAdapter.setShopStatus(token!, id, status),
    onSuccess: (s) => {
      setNotice(`Shop ${s.name} is now ${s.status}.`);
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Failed."),
  });
  const productStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      platformAdapter.setProductStatus(token!, id, status),
    onSuccess: (p) => {
      setNotice(`Product "${p.title}" is now ${p.status}.`);
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Failed."),
  });
  const resolve = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      platformAdapter.resolveDispute(
        token!,
        id,
        status,
        status === "resolved" ? "Resolved in buyer's favor by platform." : "Rejected after review.",
      ),
    onSuccess: () => {
      setNotice("Dispute updated.");
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Failed."),
  });
  const payoutPaid = useMutation({
    mutationFn: (id: string) => platformAdapter.payoutPaid(token!, id),
    onSuccess: () => {
      setNotice("Payout marked as manually paid.");
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Failed."),
  });
  const saveSettings = useMutation({
    mutationFn: () =>
      platformAdapter.settings(token!, {
        commissionRate: settings.commissionPercent ? parseFloat(settings.commissionPercent) / 100 : undefined,
        codFeeCents: settings.codFeeUsd ? Math.round(parseFloat(settings.codFeeUsd) * 100) : undefined,
      }),
    onSuccess: (s) => {
      setNotice(
        `Settings saved: commission ${Math.round(s.commissionRate * 100)}%, COD fee ${formatPrice(s.codFeeCents)}.`,
      );
      invalidate();
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Save failed."),
  });

  if (!user)
    return (
      <div className="py-6">
        <RequireLogin what="open platform admin" />
      </div>
    );
  if (!isAdmin) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold">Platform admin only</p>
        <p className="mt-1 text-neutral-500">
          Log in as admin@demo.souqly.app (password demo1234) to manage the marketplace.
        </p>
      </div>
    );
  }

  const s = stats.data;
  return (
    <div className="py-4 sm:py-6">
      <h1 className="text-xl font-extrabold sm:text-3xl">👑 Platform Admin</h1>
      <p className="mt-1 text-neutral-500">
        Marketplace owner controls: sellers, moderation, disputes, payouts, commission & COD fee.
      </p>
      <nav
        className="no-scrollbar -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        aria-label="Platform admin"
      >
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2 ${
              tab === t
                ? "bg-brand-600 text-white ring-brand-600"
                : "bg-white ring-neutral-300 hover:bg-neutral-50"
            }`}
          >
            {t}
            {t === "Disputes" && s?.openDisputes ? ` (${s.openDisputes} open)` : ""}
          </button>
        ))}
      </nav>
      {notice && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <div className="mt-4 sm:mt-6">
        {tab === "Overview" &&
          (s ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
              {[
                { label: "GMV (gross merchandise value)", value: formatPrice(s.gmvCents), icon: "🧾" },
                {
                  label: `Commission earned (${Math.round(s.commissionRate * 100)}%)`,
                  value: formatPrice(s.commissionCents),
                  icon: "💰",
                },
                { label: "Orders", value: String(s.ordersCount), icon: "📦" },
                { label: "Open disputes", value: String(s.openDisputes), icon: "⚖️" },
                { label: "Buyers", value: String(s.buyersCount), icon: "🛍️" },
                { label: "Sellers", value: String(s.sellersCount), icon: "🏪" },
                { label: "Shops", value: String(s.shopsCount), icon: "🏬" },
                { label: "Products", value: String(s.productsCount), icon: "🛒" },
              ].map((c) => (
                <div key={c.label} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
                  <p className="text-xl sm:text-2xl">{c.icon}</p>
                  <p className="mt-1 truncate text-xl font-extrabold sm:text-2xl">{c.value}</p>
                  <p className="text-xs text-neutral-500 sm:text-sm">{c.label}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-neutral-500">Loading stats…</p>
          ))}

        {tab === "Shops" && (
          <div className="space-y-3">
            {(shops.data ?? []).map((shop) => (
              <article
                key={shop.id}
                className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4 shadow-sm sm:p-5 ring-1 ring-black/5"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
                  style={{ backgroundColor: shop.brandColor }}
                >
                  {shop.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">
                    <Link href={`/shop/${shop.slug}`} className="hover:underline">
                      {shop.name}
                    </Link>{" "}
                    <StatusBadge status={shop.status} />
                  </p>
                  <p className="text-sm text-neutral-500">
                    {shop.ownerEmail} · {shop.productsCount} products · {shop.ordersCount} orders · Revenue{" "}
                    {formatPrice(shop.revenueCents)} · Commission {formatPrice(shop.commissionCents)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {shop.status !== "active" && (
                    <button
                      onClick={() => shopStatus.mutate({ id: shop.id, status: "active" })}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      {shop.status === "pending" ? "✅ Approve" : "Reactivate"}
                    </button>
                  )}
                  {shop.status === "active" && (
                    <button
                      onClick={() => shopStatus.mutate({ id: shop.id, status: "suspended" })}
                      className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Products" && (
          <div className="space-y-3">
            {(products.data ?? []).map((p) => (
              <article
                key={p.id}
                className="flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5"
              >
                <ProductImage
                  imageUrl={p.imageUrl}
                  gradient={p.gradient}
                  emoji={p.emoji}
                  alt={p.title}
                  className="h-12 w-12 shrink-0 rounded-2xl"
                  emojiClassName="text-2xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-bold">{p.title}</p>
                  <p className="text-sm text-neutral-500">
                    {p.shopName} · {formatPrice(p.priceCents)} · {p.soldCount.toLocaleString()} sold
                  </p>
                </div>
                <StatusBadge status={p.status} />
                {p.status === "active" ? (
                  <button
                    onClick={() => productStatus.mutate({ id: p.id, status: "hidden" })}
                    className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50"
                  >
                    Hide listing
                  </button>
                ) : (
                  <button
                    onClick={() => productStatus.mutate({ id: p.id, status: "active" })}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Reactivate
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Orders" && (
          <div className="space-y-3">
            {(orders.data ?? []).map((o) => (
              <article key={o.id} className="rounded-3xl bg-white p-4 shadow-sm sm:p-5 ring-1 ring-black/5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">
                    {o.id} · {o.email} ·{" "}
                    {o.paymentMethod === "cod"
                      ? "💵 COD"
                      : o.paymentMethod === "paddle"
                        ? "💳 Paddle"
                        : "💳 Stripe"}
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold">{formatPrice(o.totalCents)}</span>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
                <ul className="mt-2 space-y-1 text-sm text-neutral-600">
                  {o.subOrders.map((sub) => (
                    <li key={sub.id} className="flex flex-wrap justify-between gap-2">
                      <span>
                        🏪 {sub.shopName}: {sub.items.map((i) => `${i.title} ×${i.quantity}`).join(", ")}
                      </span>
                      <span>
                        Commission {formatPrice(sub.commissionCents)} · <StatusBadge status={sub.status} />
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {tab === "Disputes" && (
          <div className="space-y-3">
            {(disputes.data ?? []).length === 0 && (
              <p className="py-10 text-center text-neutral-500">No disputes. 🎉</p>
            )}
            {(disputes.data ?? []).map((d) => (
              <article key={d.id} className="rounded-3xl bg-white p-4 shadow-sm sm:p-5 ring-1 ring-black/5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">{d.reason}</p>
                  <StatusBadge status={d.status} />
                </div>
                <p className="mt-1 text-sm text-neutral-500">
                  {d.shopName} · Order {d.orderId} · {new Date(d.createdAt).toLocaleDateString()}
                </p>
                <p className="mt-2 text-sm">{d.description}</p>
                {d.aiSummary && (
                  <p className="mt-2 rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-700">
                    🤖 {d.aiSummary}
                  </p>
                )}
                {d.resolutionNote && (
                  <p className="mt-2 text-sm">
                    <span className="font-semibold">Decision:</span> {d.resolutionNote}
                  </p>
                )}
                {d.status === "open" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => resolve.mutate({ id: d.id, status: "resolved" })}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Resolve for buyer
                    </button>
                    <button
                      onClick={() => resolve.mutate({ id: d.id, status: "rejected" })}
                      className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50"
                    >
                      Reject dispute
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {tab === "Payouts" && (
          <div className="space-y-3">
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Phase 1 payouts are manual: pay the seller by bank transfer outside the app, then mark it paid
              here. Automatic split payouts need Stripe Connect/PayPal, which do not serve Palestine.
            </p>
            {(payouts.data ?? []).length === 0 && (
              <p className="py-6 text-center text-neutral-500">No payout requests yet.</p>
            )}
            {(payouts.data ?? []).map((p) => (
              <article
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-sm sm:p-5 ring-1 ring-black/5"
              >
                <div>
                  <p className="font-extrabold">
                    {formatPrice(p.amountCents)} → {p.shopName}
                  </p>
                  <p className="text-sm text-neutral-500">
                    {p.note} · {new Date(p.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={p.status} />
                  {p.status === "pending" && (
                    <button
                      onClick={() => payoutPaid.mutate(p.id)}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Mark manually paid
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Settings" && s && (
          <form
            className="mx-auto max-w-xl space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5"
            onSubmit={(e) => {
              e.preventDefault();
              setNotice(null);
              saveSettings.mutate();
            }}
          >
            <h2 className="text-lg font-extrabold">Marketplace settings</h2>
            <div>
              <label className={labelCls}>
                Commission rate % (currently {Math.round(s.commissionRate * 100)}%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={50}
                className={inputCls}
                placeholder={String(Math.round(s.commissionRate * 100))}
                value={settings.commissionPercent}
                onChange={(e) => setSettings({ ...settings, commissionPercent: e.target.value })}
              />
              <p className="mt-1 text-xs text-neutral-500">
                Applies to new orders. Existing sub-orders keep their rate.
              </p>
            </div>
            <div>
              <label className={labelCls}>
                Cash on Delivery fee, USD (currently {formatPrice(s.codFeeCents)})
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                className={inputCls}
                placeholder={(s.codFeeCents / 100).toFixed(2)}
                value={settings.codFeeUsd}
                onChange={(e) => setSettings({ ...settings, codFeeUsd: e.target.value })}
              />
              <p className="mt-1 text-xs text-neutral-500">
                Flat fee charged to the buyer on COD orders, kept by the platform.
              </p>
            </div>
            <button
              disabled={saveSettings.isPending}
              className="w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              Save settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
