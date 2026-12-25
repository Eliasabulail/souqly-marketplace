export const styles = {
  root: "fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur md:hidden",
  grid: "mx-auto grid h-16 max-w-md grid-cols-5",
  centerLink: "relative flex flex-col items-center justify-end pb-1.5",
  centerIcon:
    "absolute -top-3 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-rose-500 text-2xl text-white shadow-lg ring-4 ring-white transition active:scale-95",
  centerLabel: "text-[11px] font-bold text-brand-700",
  tabLink:
    "relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition active:scale-95",
  tabActive: "text-brand-700",
  tabInactive: "text-neutral-500",
  tabIcon: "relative text-[22px] leading-none",
  tabBadge:
    "absolute -right-3 -top-1.5 min-w-[18px] rounded-full bg-brand-600 px-1 text-center text-[11px] font-bold leading-[18px] text-white",
  tabLabel: "text-[11px] leading-none",
  tabLabelActive: "font-bold",
  tabLabelInactive: "font-medium",
  activeBar: "absolute top-0 h-0.5 w-8 rounded-full bg-brand-600",
} as const;
