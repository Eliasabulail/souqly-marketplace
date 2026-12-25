import { useQuery } from "@tanstack/react-query";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";

export function useSellerDashboardScreen() {
  const token = useAuth((s) => s.token);
  const stats = useQuery({
    queryKey: queryKeys.sellerDashboard(token),
    queryFn: () => sellerAdapter.dashboard(token!),
    enabled: Boolean(token),
  });
  const s = stats.data;
  return {
    isLoading: stats.isLoading,
    isError: stats.isError || !s,
    cards: s
      ? [
          { label: "Sales (after discounts)", value: s.salesLabel, icon: "🧾" },
          {
            label: `Your earnings (after ${Math.round(s.commissionRate * 100)}% commission)`,
            value: s.earningsLabel,
            icon: "💰",
          },
          { label: "Platform commission", value: s.commissionLabel, icon: "🏛️" },
          { label: "Orders to handle", value: String(s.pendingOrders), icon: "📦" },
          { label: "Products listed", value: String(s.productsCount), icon: "🛍️" },
          { label: "Shop rating", value: s.shop.rating ? `${s.shop.rating}★` : "—", icon: "⭐" },
        ]
      : [],
    recentSubOrders: (s?.recentSubOrders ?? []).map((sub) => ({
      ...sub,
      itemsSummary: sub.items.map((i) => `${i.emoji} ${i.title} ×${i.quantity}`).join(", "),
      paymentLabel:
        sub.paymentMethod === "cod" ? "💵 COD" : sub.paymentMethod === "paddle" ? "💳 Paddle" : "💳 Stripe",
    })),
    topProducts: s?.topProducts ?? [],
  };
}
