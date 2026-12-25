export const styles = {
  root: "mx-auto max-w-md py-10",
  card: "rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5",
  title: "text-2xl font-extrabold",
  subtitle: "mt-1 text-sm text-neutral-500",
  form: "mt-5 space-y-4",
  errorText: "rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700",
  submitButton:
    "w-full rounded-xl bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-50",
  switchText: "mt-4 text-center text-sm text-neutral-500",
  switchLink: "font-semibold text-brand-700 hover:underline",
  demoSection: "mt-6 border-t pt-4",
  demoTitle: "mb-2 text-sm font-bold",
  demoGrid: "grid grid-cols-2 gap-2",
  demoButton: "rounded-xl px-3 py-2.5 text-sm font-medium ring-1 ring-neutral-300 hover:bg-brand-50",
} as const;
