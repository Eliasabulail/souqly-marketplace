export const styles = {
  loadingText: "py-10 text-center text-neutral-500",
  filters:
    "no-scrollbar -mx-4 mb-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0",
  filterButton:
    "flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2",
  filterActive: "bg-brand-600 text-white ring-brand-600",
  filterInactive: "bg-white ring-neutral-300 hover:bg-neutral-50",
  noticeText: "mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800",
  list: "space-y-4",
  card: "rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5",
  cardHeader: "flex flex-wrap items-center justify-between gap-2",
  cardTitle: "font-extrabold",
  cardMeta: "text-sm text-neutral-500",
  itemList: "mt-3 space-y-1 text-sm",
  itemRow: "flex justify-between",
  personalization: "text-neutral-500",
  itemPrice: "font-medium",
  codNote: "mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900",
  totalsGrid: "mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4",
  totalValue: "font-bold",
  commissionValue: "font-bold text-red-600",
  earningsValue: "font-bold text-emerald-700",
  codEarningsNote: "mt-2 text-xs text-neutral-500",
  actions: "mt-4 flex flex-wrap gap-2",
  primaryAction:
    "min-h-[44px] flex-1 rounded-xl bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50 sm:flex-none",
  secondaryAction:
    "min-h-[44px] flex-1 rounded-xl px-4 py-2.5 font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50 disabled:opacity-50 sm:flex-none",
} as const;
