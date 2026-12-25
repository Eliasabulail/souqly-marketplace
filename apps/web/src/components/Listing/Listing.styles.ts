export const styles = {
  root: "grid gap-4 sm:gap-6 lg:grid-cols-[220px_1fr]",
  filtersToggle:
    "flex min-h-[48px] items-center justify-between rounded-2xl bg-white px-4 font-semibold shadow-sm ring-1 ring-black/5 lg:hidden",
  filtersOpen: "block",
  filtersClosed: "hidden",
  filtersPanel:
    "space-y-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 lg:sticky lg:top-32 lg:block lg:self-start",
  filterTitle: "mb-2 text-sm font-bold",
  filterInput:
    "min-h-[48px] w-full rounded-xl border border-neutral-300 bg-white px-3 text-base lg:min-h-0 lg:py-2 lg:text-sm",
  ratingOptions: "flex flex-wrap gap-1.5",
  ratingButton:
    "flex min-h-[40px] items-center rounded-full px-3.5 text-xs font-semibold ring-1 lg:min-h-0 lg:px-3 lg:py-1",
  ratingButtonActive: "bg-brand-600 text-white ring-brand-600",
  ratingButtonInactive: "ring-neutral-300 hover:bg-neutral-50",
  typeOptions: "space-y-1.5 text-sm",
  typeOption: "flex min-h-[44px] cursor-pointer items-center gap-2.5 lg:min-h-0",
  radioInput: "h-5 w-5 accent-brand-600",
  freeShippingOption: "flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium lg:min-h-0",
  askAiLink:
    "flex min-h-[48px] items-center justify-center rounded-xl bg-neutral-900 text-center text-sm font-semibold text-white hover:bg-neutral-700 lg:min-h-0 lg:py-2.5",
  errorText: "py-10 text-center text-red-600",
  resultCount: "mb-3 text-sm text-neutral-500",
} as const;
