import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { formatPrice } from "@ai-store/shared";
import { platformAdapter } from "@/lib/adapters/platform.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { TABS, type PlatformTab } from "./PlatformScreen.constants";
import type { PlatformSettingsState } from "./PlatformScreen.types";

export function usePlatformScreen() {
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<PlatformTab>("Overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [settings, setSettings] = useState<PlatformSettingsState>({ commissionPercent: "", codFeeUsd: "" });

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

  const s = stats.data;
  return {
    user,
    isAdmin,
    tab,
    setTab,
    tabs: TABS.map((t) => ({
      value: t,
      label: t === "Disputes" && s?.openDisputes ? `${t} (${s.openDisputes} open)` : t,
    })),
    notice,
    statsCards: s
      ? [
          { label: "GMV (gross merchandise value)", value: s.gmvLabel, icon: "🧾" },
          {
            label: `Commission earned (${Math.round(s.commissionRate * 100)}%)`,
            value: s.commissionLabel,
            icon: "💰",
          },
          { label: "Orders", value: String(s.ordersCount), icon: "📦" },
          { label: "Open disputes", value: String(s.openDisputes), icon: "⚖️" },
          { label: "Buyers", value: String(s.buyersCount), icon: "🛍️" },
          { label: "Sellers", value: String(s.sellersCount), icon: "🏪" },
          { label: "Shops", value: String(s.shopsCount), icon: "🏬" },
          { label: "Products", value: String(s.productsCount), icon: "🛒" },
        ]
      : null,
    shops: (shops.data ?? []).map((shop) => ({ ...shop, initial: shop.name.charAt(0) })),
    products: products.data ?? [],
    orders: (orders.data ?? []).map((o) => ({
      ...o,
      paymentLabel:
        o.paymentMethod === "cod" ? "💵 COD" : o.paymentMethod === "paddle" ? "💳 Paddle" : "💳 Stripe",
      subOrders: o.subOrders.map((sub) => ({
        ...sub,
        itemsSummary: sub.items.map((i) => `${i.title} ×${i.quantity}`).join(", "),
      })),
    })),
    disputes: disputes.data ?? [],
    payouts: payouts.data ?? [],
    settings,
    setSettingsField: <K extends keyof PlatformSettingsState>(key: K, value: PlatformSettingsState[K]) =>
      setSettings((prev) => ({ ...prev, [key]: value })),
    settingsMeta: s
      ? {
          commissionPercentLabel: `${Math.round(s.commissionRate * 100)}%`,
          commissionPercentPlaceholder: String(Math.round(s.commissionRate * 100)),
          codFeeLabel: s.codFeeLabel,
          codFeePlaceholder: (s.codFeeCents / 100).toFixed(2),
        }
      : null,
    onShopStatus: (id: string, status: string) => shopStatus.mutate({ id, status }),
    onProductStatus: (id: string, status: string) => productStatus.mutate({ id, status }),
    onResolveDispute: (id: string, status: string) => resolve.mutate({ id, status }),
    onPayoutPaid: (id: string) => payoutPaid.mutate(id),
    saveSettingsPending: saveSettings.isPending,
    onSaveSettings: (e: FormEvent) => {
      e.preventDefault();
      setNotice(null);
      saveSettings.mutate();
    },
  };
}
