export const styles = {
  root: "mx-auto max-w-md py-10",
  card: "rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5",
  title: "text-2xl font-extrabold",
  accountTypes: "mt-4 grid grid-cols-2 gap-2",
  accountTypeButton: "rounded-xl px-3 py-3 text-sm font-semibold ring-1",
  accountTypeSelected: "bg-brand-50 text-brand-700 ring-2 ring-brand-500",
  accountTypeUnselected: "ring-neutral-300 hover:bg-neutral-50",
  form: "mt-5 space-y-4",
  errorText: "rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700",
  submitButton:
    "w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50",
  switchText: "mt-4 text-center text-sm text-neutral-500",
  switchLink: "font-semibold text-brand-700 hover:underline",
  loadingText: "py-16 text-center text-neutral-500",
} as const;
