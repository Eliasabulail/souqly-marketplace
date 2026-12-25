export const styles = {
  openButton:
    "fixed bottom-5 right-5 z-40 hidden rounded-full bg-neutral-900 px-5 py-3.5 font-semibold text-white shadow-xl transition hover:bg-neutral-700 md:block",
  overlay: "fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center",
  panel: "flex h-[86vh] w-full max-w-lg flex-col rounded-t-3xl bg-neutral-50 p-4 shadow-2xl sm:rounded-3xl",
  header: "mb-2 flex items-center justify-between",
  title: "font-bold",
  closeButton: "rounded-full px-3 py-1 text-lg hover:bg-neutral-200",
} as const;
