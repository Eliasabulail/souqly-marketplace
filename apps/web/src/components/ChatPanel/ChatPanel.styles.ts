export const styles = {
  root: "flex flex-col",
  rootCompact: "h-full",
  messages: "min-h-0 space-y-3 overflow-y-auto px-0.5 py-2 sm:space-y-4 sm:px-1",
  messagesCompact: "flex-1",
  messagesPage: "max-h-[62vh]",
  messageRowUser: "flex justify-end",
  messageRowAssistant: "flex justify-start",
  messageWrap: "max-w-[94%] sm:max-w-[80%]",
  messageWrapAssistant: "w-full",
  bubble: "whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed",
  bubbleUser: "bg-brand-600 text-white",
  bubbleAssistant: "bg-white shadow-sm ring-1 ring-black/5",
  productRail:
    "no-scrollbar -mx-1 mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0",
  productCard:
    "w-[46%] max-w-[180px] shrink-0 snap-start overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 sm:w-auto sm:max-w-none",
  productImage: "aspect-square sm:aspect-[16/9]",
  productEmoji: "text-4xl",
  productBody: "space-y-1 p-2.5",
  productTitle: "line-clamp-2 text-xs font-medium hover:underline",
  productShop: "text-[11px] text-neutral-500",
  productFooter: "flex items-center justify-between",
  productPrice: "font-extrabold text-brand-700",
  addButton:
    "flex min-h-[36px] items-center rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700 active:scale-95 sm:min-h-0 sm:px-2.5 sm:py-1",
  quickPrompts:
    "no-scrollbar -mx-1 flex shrink-0 snap-x gap-2 overflow-x-auto px-1 py-2.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-3",
  quickPrompt:
    "flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white px-3.5 text-xs font-medium ring-1 ring-neutral-300 hover:bg-brand-50 disabled:opacity-50 sm:min-h-0 sm:px-3 sm:py-1.5",
  form: "flex shrink-0 gap-2 pb-[env(safe-area-inset-bottom)]",
  input:
    "min-h-[52px] min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 text-base outline-none focus:border-brand-500 sm:min-h-0 sm:py-3 sm:text-sm",
  sendButton:
    "min-h-[52px] shrink-0 rounded-full bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50 sm:min-h-0 sm:px-6 sm:py-3",
} as const;
