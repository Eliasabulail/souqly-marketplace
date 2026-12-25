export const styles = {
  root: "grid gap-6 lg:grid-cols-2",
  createCard: "h-fit rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5",
  cardTitle: "font-extrabold",
  cardText: "mt-1 text-sm text-neutral-500",
  form: "mt-4 space-y-4",
  noticeText: "rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800",
  submitButton:
    "w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50",
  tipNote: "mt-5 rounded-2xl bg-brand-50 p-4 text-sm text-brand-700",
  listTitle: "mb-3 font-extrabold",
  list: "space-y-3",
  couponCard: "flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5",
  couponIcon: "flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-2xl",
  couponBody: "flex-1",
  couponCode: "font-extrabold tracking-wide",
  couponPercent: "text-brand-700",
  couponDescription: "text-sm text-neutral-500",
  deleteButton:
    "rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50",
} as const;
