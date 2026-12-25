export const styles = {
  loadingText: "py-10 text-center text-neutral-500",
  root: "space-y-6",
  cardsGrid: "grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4",
  statCard: "rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5",
  statIcon: "text-2xl",
  statValue: "mt-1 text-2xl font-extrabold",
  statLabel: "text-sm font-medium",
  statHint: "text-xs text-neutral-500",
  panelTitle: "font-extrabold",
  payoutNote: "mt-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900",
  noticeText: "mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800",
  requestButton:
    "mt-4 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50",
  payoutList: "mt-5 space-y-3",
  emptyText: "text-sm text-neutral-500",
  payoutRow:
    "flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3 last:border-0",
  payoutAmount: "font-bold",
  payoutDate: "text-xs text-neutral-400",
} as const;
