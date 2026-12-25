export const styles = {
  root: "mt-10 bg-neutral-900 pb-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] text-neutral-300 sm:mt-16 md:pb-0",
  grid: "mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-4",
  logo: "text-xl font-extrabold text-white",
  logoAccent: "text-brand-500",
  tagline: "mt-2 text-sm",
  columnTitle: "font-bold text-white",
  linkList: "mt-2 space-y-1.5 text-sm",
  link: "hover:underline",
  legal: "border-t border-neutral-800 py-4 text-center text-xs text-neutral-500",
  chatHidden: "hidden md:block",
} as const;
