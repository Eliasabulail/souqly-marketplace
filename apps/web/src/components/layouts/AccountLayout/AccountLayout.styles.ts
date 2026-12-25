export const styles = {
  root: "py-4 sm:py-6",
  title: "text-xl font-extrabold sm:text-3xl",
  userLine: "mt-1 text-neutral-500",
  tabs: "no-scrollbar -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0",
  tabLink:
    "flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ring-1 sm:min-h-0 sm:py-2",
  tabActive: "bg-brand-600 text-white ring-brand-600",
  tabInactive: "bg-white ring-neutral-300 hover:bg-neutral-50",
  sellerLink:
    "flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-neutral-900 px-4 text-sm font-semibold text-white hover:bg-neutral-700 sm:min-h-0 sm:py-2",
  content: "mt-4 sm:mt-6",
} as const;
