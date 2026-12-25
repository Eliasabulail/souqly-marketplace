export const styles = {
  root: "py-4 sm:py-6",
  title: "text-xl font-extrabold sm:text-3xl",
  subtitle: "mt-1 text-sm text-neutral-500 sm:text-base",
  flashDealsLink:
    "mt-4 flex min-h-[56px] items-center justify-between rounded-2xl bg-gradient-to-r from-red-600 to-brand-600 px-4 py-3 font-bold text-white shadow-sm transition active:scale-[0.99]",
  askAiLink:
    "mt-3 flex min-h-[56px] items-center justify-between rounded-2xl bg-neutral-900 px-4 py-3 font-bold text-white shadow-sm transition active:scale-[0.99]",
  grid: "mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5",
  categoryCard:
    "flex min-h-[112px] flex-col items-center justify-center rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-black/5 transition hover:shadow-md active:scale-[0.98]",
  categoryEmoji: "text-4xl",
  categoryName: "mt-2 text-sm font-bold leading-tight",
  categoryDescription: "mt-1 line-clamp-2 text-xs text-neutral-500",
  emptyText: "py-10 text-center text-neutral-500",
} as const;
