"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatPrice } from "@ai-store/shared";
import { StatusBadge } from "@/components/ui";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export default function SellerEarningsPage() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const earnings = useQuery({
    queryKey: queryKeys.sellerEarnings(token),
    queryFn: () => sellerAdapter.earnings(token!),
    enabled: Boolean(token),
  });
  const request = useMutation({
    mutationFn: () => sellerAdapter.requestPayout(token!),
    onSuccess: (p) => {
      setNotice(
        `Payout of ${formatPrice(p.amountCents)} requested. Phase 1 payouts are manual — the platform pays by bank transfer and marks it paid here.`,
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.sellerEarnings() });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Payout request failed."),
  });

  if (earnings.isLoading) return <p className="py-10 text-center text-neutral-500">Loading earnings…</p>;
  if (!earnings.data) return <p className="py-10 text-center text-neutral-500">No shop found.</p>;
  const e = earnings.data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {[
          {
            label: "Available balance",
            value: formatPrice(e.balanceCents),
            icon: "💰",
            hint: "Delivered orders, ready to pay out",
          },
          {
            label: "Pending (not yet credited)",
            value: formatPrice(e.pendingCents),
            icon: "⏳",
            hint: "Paid/shipped — COD counts after delivery",
          },
          {
            label: "Total earnings",
            value: formatPrice(e.totalEarningsCents),
            icon: "📈",
            hint: "After commission",
          },
          {
            label: `Commission paid (${Math.round(e.commissionRate * 100)}%)`,
            value: formatPrice(e.totalCommissionCents),
            icon: "🏛️",
            hint: "Platform fee per sale",
          },
        ].map((c) => (
          <div key={c.label} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <p className="text-2xl">{c.icon}</p>
            <p className="mt-1 text-2xl font-extrabold">{c.value}</p>
            <p className="text-sm font-medium">{c.label}</p>
            <p className="text-xs text-neutral-500">{c.hint}</p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-extrabold">Payouts</h2>
        <p className="mt-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{e.payoutMethodNote}</p>
        {notice && (
          <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{notice}</p>
        )}
        <button
          onClick={() => request.mutate()}
          disabled={request.isPending || e.balanceCents <= 0}
          className="mt-4 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          Request payout of {formatPrice(Math.max(0, e.balanceCents))}
        </button>
        <div className="mt-5 space-y-3">
          {e.payouts.length === 0 && <p className="text-sm text-neutral-500">No payouts yet.</p>}
          {e.payouts.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3 last:border-0"
            >
              <div>
                <p className="font-bold">{formatPrice(p.amountCents)}</p>
                <p className="text-sm text-neutral-500">{p.note}</p>
                <p className="text-xs text-neutral-400">{new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
              <StatusBadge status={p.status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
