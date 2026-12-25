export const styles = {
  root: "flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:shadow-md",
  imageLink: "relative block",
  image: "aspect-square p-4 sm:aspect-[4/3]",
  imageEmoji: "text-5xl sm:text-6xl",
  discountBadge: "absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white",
  instantBadge:
    "absolute right-2 top-2 rounded-full bg-neutral-900/85 px-2 py-0.5 text-xs font-semibold text-white",
  body: "flex flex-1 flex-col gap-1 p-2.5 sm:gap-1.5 sm:p-3.5",
  titleLink: "line-clamp-2 min-h-[2.5em] text-[13px] font-medium leading-snug hover:underline sm:text-sm",
  ratingRow: "flex flex-wrap items-center gap-x-1.5",
  soldCount: "text-[11px] text-neutral-500 sm:text-xs",
  shopLine: "hidden text-xs text-neutral-500 sm:block",
  shopLink: "font-medium text-brand-700 hover:underline",
  priceRow: "mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-0.5",
  price: "text-base font-extrabold text-brand-700 sm:text-lg",
  compareAtPrice: "text-xs text-neutral-400 line-through sm:text-sm",
  badgeRow: "flex flex-wrap gap-1",
  successBadge: "rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700",
  codBadge: "rounded bg-sky-50 px-1.5 py-0.5 text-[11px] font-semibold text-sky-700",
  deliveryBadge:
    "hidden rounded bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-600 sm:inline",
} as const;
