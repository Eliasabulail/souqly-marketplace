export const styles = {
  root: "space-y-5",
  aiSection: "rounded-3xl bg-neutral-900 p-5 text-white shadow-sm",
  sectionTitle: "font-extrabold",
  aiText: "mt-1 text-sm text-neutral-300",
  aiRow: "mt-3 flex flex-col gap-2 sm:flex-row",
  aiInput:
    "flex-1 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-sm text-white outline-none placeholder:text-neutral-500",
  aiButton:
    "rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50",
  aiNote: "mt-3 rounded-xl bg-white/10 px-3 py-2 text-sm",
  section: "space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5",
  fieldGrid: "grid gap-4 sm:grid-cols-3",
  gradientOptions: "flex flex-wrap gap-1.5 pt-1",
  gradientSwatch: "h-8 w-8 rounded-lg bg-gradient-to-br",
  gradientSwatchSelected: "ring-2 ring-neutral-900 ring-offset-2",
  typeGrid: "grid gap-2 sm:grid-cols-2",
  typeOption: "rounded-2xl p-4 text-left ring-1",
  typeOptionSelected: "bg-brand-50 ring-2 ring-brand-500",
  typeOptionUnselected: "ring-neutral-200 hover:bg-neutral-50",
  typeTitle: "font-bold",
  typeText: "mt-1 text-sm text-neutral-500",
  freeShippingOption: "flex items-end gap-2 pb-2.5 text-sm font-medium",
  personalizeOption: "flex items-center gap-2 text-sm font-medium",
  errorText: "rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700",
  submitButton:
    "w-full rounded-xl bg-brand-600 py-3.5 text-lg font-semibold text-white hover:bg-brand-700 disabled:opacity-50",
} as const;
