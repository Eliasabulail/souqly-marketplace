export const styles = {
  root: "fixed inset-x-4 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-neutral-900 px-4 py-3 text-white shadow-lg md:inset-x-auto md:bottom-4 md:right-4",
  text: "flex-1 text-sm",
  installButton: "flex min-h-[44px] shrink-0 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold",
  dismissButton: "flex h-11 w-11 shrink-0 items-center justify-center text-lg leading-none",
} as const;
