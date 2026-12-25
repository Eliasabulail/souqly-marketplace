import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { formatPrice, type SubOrder } from "@ai-store/shared";
import { sellerAdapter } from "@/lib/adapters/seller.adapter";
import type { SellerSubOrderView } from "@/lib/models/orders";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { ORDER_FILTERS } from "./SellerOrdersScreen.constants";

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

export function useSellerOrdersScreen() {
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

  const all = orders.data ?? [];
  const shown = all.filter((o: SellerSubOrderView) =>
    filter === "all" ? true : filter === "todo" ? actionsFor(o).length > 0 : o.paymentMethod === filter,
  );

  return {
    isLoading: orders.isLoading,
    filter,
    setFilter,
    filters: ORDER_FILTERS,
    notice,
    orders: shown.map((sub) => ({
      ...sub,
      paymentLabel:
        sub.paymentMethod === "cod" ? "💵 COD" : sub.paymentMethod === "paddle" ? "💳 Paddle" : "💳 Stripe",
      commissionPercentLabel: `${Math.round(sub.commissionRate * 100)}%`,
      showCodNote:
        sub.paymentMethod === "cod" && !["delivered_paid", "refused", "cancelled"].includes(sub.status),
      actions: actionsFor(sub),
      items: sub.items.map((i) => ({
        ...i,
        lineTotalLabel: formatPrice(i.priceCents * i.quantity),
        personalizationEntries: Object.entries(i.personalization).filter(([, v]) => v),
      })),
    })),
    isEmpty: shown.length === 0,
    statusPending: setStatus.isPending,
    onSetStatus: (subId: string, status: string) => setStatus.mutate({ subId, status }),
  };
}
