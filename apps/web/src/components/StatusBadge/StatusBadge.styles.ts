export const styles = {
  badge: "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
} as const;

export const statusStyles: Record<string, string> = {
  pending_payment: "bg-amber-100 text-amber-800",
  pending_confirmation: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  paid: "bg-sky-100 text-sky-800",
  shipped: "bg-violet-100 text-violet-800",
  delivered: "bg-emerald-100 text-emerald-800",
  delivered_paid: "bg-emerald-100 text-emerald-800",
  completed: "bg-emerald-600 text-white",
  cancelled: "bg-neutral-200 text-neutral-600",
  refused: "bg-red-100 text-red-700",
  refunded: "bg-red-100 text-red-700",
  active: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  suspended: "bg-red-100 text-red-700",
  hidden: "bg-neutral-200 text-neutral-600",
  open: "bg-amber-100 text-amber-800",
  resolved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
  manual: "bg-sky-100 text-sky-800",
};

export const statusFallback = "bg-neutral-100 text-neutral-700";
