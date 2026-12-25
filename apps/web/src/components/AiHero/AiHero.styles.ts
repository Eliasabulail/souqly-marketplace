export const styles = {
  root: "mx-auto mt-5 max-w-2xl sm:mt-6",
  form: "flex overflow-hidden rounded-full bg-white shadow-lg ring-1 ring-black/10",
  input:
    "min-h-[52px] min-w-0 flex-1 px-4 text-base text-neutral-900 outline-none sm:px-5 sm:py-3.5 sm:text-base",
  submitButton: "shrink-0 bg-neutral-900 px-4 font-semibold text-white hover:bg-neutral-700 sm:px-5",
  prompts:
    "no-scrollbar -mx-4 mt-3 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0",
  promptLink:
    "flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white/85 px-3.5 text-xs font-medium text-neutral-800 ring-1 ring-black/10 hover:bg-white sm:min-h-0 sm:py-1.5",
} as const;
