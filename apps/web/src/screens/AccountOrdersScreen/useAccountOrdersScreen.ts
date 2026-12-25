import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { formatPrice } from "@ai-store/shared";
import { accountAdapter } from "@/lib/adapters/account.adapter";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import type { DisputeFormState } from "./AccountOrdersScreen.types";

export function useAccountOrdersScreen() {
  const token = useAuth((s) => s.token);
  const queryClient = useQueryClient();
  const [disputeFor, setDisputeFor] = useState<string | null>(null);
  const [disputeForm, setDisputeForm] = useState<DisputeFormState>({ reason: "", description: "" });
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

  return {
    isLoading: orders.isLoading,
    isEmpty: !orders.data?.length,
    orders: (orders.data ?? []).map((order) => ({
      ...order,
      paymentLabel:
        order.paymentMethod === "cod"
          ? "💵 Cash on Delivery"
          : order.paymentMethod === "paddle"
            ? "💳 Paddle"
            : "💳 Stripe",
      canCancel: ["pending_confirmation", "pending_payment"].includes(order.status),
      subOrders: order.subOrders.map((sub) => ({
        ...sub,
        canConfirmReceipt: sub.status === "delivered" && sub.paymentMethod !== "cod",
        canDispute: ["delivered", "delivered_paid", "completed", "shipped"].includes(sub.status),
        disputeOpen: disputeFor === sub.id,
        items: sub.items.map((i) => ({
          ...i,
          lineTotalLabel: formatPrice(i.priceCents * i.quantity),
          personalizationEntries: Object.entries(i.personalization).filter(([, v]) => v),
        })),
      })),
    })),
    notice,
    disputeForm,
    setDisputeField: <K extends keyof DisputeFormState>(key: K, value: DisputeFormState[K]) =>
      setDisputeForm((f) => ({ ...f, [key]: value })),
    disputePending: dispute.isPending,
    onCancelOrder: (id: string) => cancel.mutate(id),
    onConfirmReceipt: (subId: string) => confirmReceipt.mutate(subId),
    onToggleDispute: (subId: string) => setDisputeFor((current) => (current === subId ? null : subId)),
    onSubmitDispute: (e: FormEvent) => {
      e.preventDefault();
      dispute.mutate();
    },
  };
}
