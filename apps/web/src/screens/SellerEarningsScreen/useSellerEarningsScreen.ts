import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatPrice } from "@ai-store/shared";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerEarningsScreen() {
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

  const e = earnings.data;
  return {
    isLoading: earnings.isLoading,
    earnings: e,
    cards: e
      ? [
          {
            label: "Available balance",
            value: e.balanceLabel,
            icon: "💰",
            hint: "Delivered orders, ready to pay out",
          },
          {
            label: "Pending (not yet credited)",
            value: e.pendingLabel,
            icon: "⏳",
            hint: "Paid/shipped — COD counts after delivery",
          },
          {
            label: "Total earnings",
            value: e.totalEarningsLabel,
            icon: "📈",
            hint: "After commission",
          },
          {
            label: `Commission paid (${Math.round(e.commissionRate * 100)}%)`,
            value: e.totalCommissionLabel,
            icon: "🏛️",
            hint: "Platform fee per sale",
          },
        ]
      : [],
    notice,
    requestPending: request.isPending,
    requestDisabled: request.isPending || (e?.balanceCents ?? 0) <= 0,
    requestLabel: `Request payout of ${formatPrice(Math.max(0, e?.balanceCents ?? 0))}`,
    onRequestPayout: () => request.mutate(),
  };
}
