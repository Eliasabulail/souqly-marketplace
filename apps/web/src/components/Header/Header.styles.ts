export const styles = {
  root: "sticky top-0 z-40 bg-white/95 shadow-sm backdrop-blur",
  bar: "mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:h-auto sm:gap-3 sm:px-4 sm:py-3",
  logo: "shrink-0 text-xl font-extrabold tracking-tight sm:text-2xl",
  logoAccent: "text-brand-600",
  logoTag:
    "ml-1.5 hidden align-middle text-[10px] font-bold uppercase tracking-wider text-neutral-400 sm:inline",
  searchForm: "flex flex-1 items-center",
  searchInput:
    "h-11 w-full min-w-0 rounded-l-full border-2 border-r-0 border-brand-500 px-4 text-base outline-none sm:h-auto sm:py-2 sm:text-sm",
  searchButton:
    "flex h-11 shrink-0 items-center rounded-r-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 sm:h-auto sm:py-2.5",
  askAiLink:
    "hidden shrink-0 rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 sm:block",
  cartButton:
    "relative flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-full px-2 text-lg ring-1 ring-neutral-300 hover:bg-neutral-50 sm:h-auto sm:px-3 sm:py-2 sm:text-sm sm:font-semibold",
  cartLabel: "hidden sm:inline",
  cartBadge:
    "absolute -right-1 -top-1 min-w-[18px] rounded-full bg-brand-600 px-1 text-center text-[11px] font-bold leading-[18px] text-white",
  accountLinks: "hidden shrink-0 items-center gap-2 md:flex",
  accountLink: "text-sm font-semibold hover:underline",
  logoutButton: "text-sm text-neutral-500 hover:underline",
  signupLink: "rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700",
  categoryNav: "border-t border-neutral-100",
  categoryList:
    "no-scrollbar mx-auto flex max-w-7xl snap-x snap-mandatory gap-1 overflow-x-auto px-3 text-sm sm:px-4 sm:py-1.5",
  categoryLink:
    "flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 hover:bg-brand-50 hover:text-brand-700 sm:min-h-0 sm:py-1",
  flashDealsLink:
    "flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 font-semibold text-red-600 hover:bg-red-50 sm:min-h-0 sm:py-1",
  mobileCategoryLink:
    "flex min-h-[44px] shrink-0 snap-start items-center whitespace-nowrap rounded-full px-3 hover:bg-brand-50 sm:min-h-0 sm:py-1 md:hidden",
} as const;
