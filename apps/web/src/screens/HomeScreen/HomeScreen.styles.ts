export const styles = {
  root: "pb-4",
  hero: "-mx-4 bg-gradient-to-br from-brand-600 via-orange-500 to-rose-500 px-4 py-7 text-center text-white shadow-lg sm:mx-0 sm:mt-4 sm:rounded-3xl sm:px-6 sm:py-12",
  heroTitle: "mx-auto max-w-3xl text-[26px] font-extrabold leading-tight sm:text-5xl",
  heroText: "mx-auto mt-2 max-w-2xl text-sm text-white/90 sm:mt-3 sm:text-base",
  heroPerks:
    "mx-auto mt-5 grid max-w-md grid-cols-2 gap-x-3 gap-y-1.5 text-left text-[13px] font-medium text-white/95 sm:mt-6 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-1 sm:text-sm",
  categoriesSection: "mt-6 sm:mt-8",
  sectionTitle: "mb-3 text-lg font-extrabold sm:text-xl",
  categoryRail:
    "no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-5",
  categoryCard:
    "flex w-[104px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl bg-white px-2 py-4 text-center shadow-sm ring-1 ring-black/5 transition hover:shadow-md active:scale-[0.98] sm:w-auto sm:p-5",
  categoryEmoji: "text-3xl sm:text-4xl",
  categoryName: "mt-2 text-[13px] font-bold leading-tight sm:text-base",
  categoryDescription: "mt-1 line-clamp-2 hidden text-xs text-neutral-500 sm:block",
  section: "mt-7 sm:mt-10",
  flashDealsHeader: "mb-3 flex flex-wrap items-center gap-2 sm:gap-3",
  flashDealsTitle: "text-lg font-extrabold sm:text-xl",
  seeAllLink: "ml-auto text-sm font-semibold text-brand-700 hover:underline",
  recommendedHeader: "mb-3 flex items-center gap-3",
  recommendedNote: "hidden text-sm text-neutral-500 sm:inline",
  shopRail:
    "no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-4",
  shopCard:
    "w-[72%] max-w-[280px] shrink-0 snap-start rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition hover:shadow-md sm:w-auto sm:max-w-none sm:p-5",
  shopAvatar: "flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold text-white",
  shopName: "mt-3 font-bold",
  shopTagline: "mt-1 line-clamp-2 text-sm text-neutral-500",
  shopSales: "mt-2 text-xs font-medium text-neutral-500",
  sellCta: "mt-8 rounded-3xl bg-neutral-900 px-4 py-8 text-center text-white sm:mt-12 sm:px-6 sm:py-10",
  sellCtaTitle: "text-2xl font-extrabold sm:text-3xl",
  sellCtaText: "mx-auto mt-2 max-w-xl text-neutral-300",
  sellCtaLink:
    "mt-5 inline-flex min-h-[48px] items-center rounded-full bg-brand-600 px-7 py-3 font-semibold text-white hover:bg-brand-700",
} as const;
