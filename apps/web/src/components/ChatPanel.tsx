"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatPrice, type CartItem, type ChatStreamEvent, type Product } from "@ai-store/shared";
import { API_URL } from "@/lib/api";
import { useCart } from "@/stores/cart";
import { ProductImage, Stars } from "./ui";

interface Msg {
  role: "user" | "assistant";
  content: string;
  products?: Product[];
}

const QUICK_PROMPTS = [
  "Gift for my dad who loves fishing, under $15",
  "Wireless earbuds under $25",
  "Something for a kids bedroom",
  "Birthday gift for a 5 year old",
  "Home upgrades under $20",
  "Compare the best chargers",
];

export function ChatPanel({ shopSlug, compact = false }: { shopSlug?: string; compact?: boolean }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: shopSlug
        ? "Hi! I can search this shop and the whole marketplace for you. What are you looking for?"
        : "Hi! I'm the Souqly AI assistant — I search every seller on the marketplace. Tell me who it's for, your budget, or what you need.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const addItem = useCart((s) => s.addItem);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /** Patch the trailing assistant message (streaming tokens/products). */
  function updateLast(patch: (msg: Msg) => Msg) {
    setMessages((m) => {
      const last = m[m.length - 1];
      if (!last) return m;
      return [...m.slice(0, -1), patch(last)];
    });
  }

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    try {
      const res = await fetch(`${API_URL}/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, shopSlug }),
      });
      if (!res.ok || !res.body) throw new Error(`Chat API ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          if (!chunk.startsWith("data: ")) continue;
          const event = JSON.parse(chunk.slice(6)) as ChatStreamEvent;
          if (event.type === "token") {
            updateLast((msg) => ({ ...msg, content: msg.content + event.text }));
          } else if (event.type === "products") {
            updateLast((msg) => ({ ...msg, products: event.products }));
          } else if (event.type === "cart") {
            addItem(event.item as CartItem);
          } else if (event.type === "error") {
            updateLast((msg) => ({ ...msg, content: event.message }));
          }
        }
      }
    } catch {
      updateLast((msg) => ({
        ...msg,
        content: "I couldn't reach the marketplace API. Is the backend running on port 3001?",
      }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`flex flex-col ${compact ? "h-full" : ""}`}>
      <div
        className={`min-h-0 space-y-3 overflow-y-auto px-0.5 py-2 sm:space-y-4 sm:px-1 ${compact ? "flex-1" : "max-h-[62vh]"}`}
      >
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className={`max-w-[94%] sm:max-w-[80%] ${m.role === "user" ? "" : "w-full"}`}>
              <div
                className={`whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user" ? "bg-brand-600 text-white" : "bg-white shadow-sm ring-1 ring-black/5"
                }`}
              >
                {m.content || (busy && i === messages.length - 1 ? "Searching all sellers…" : "")}
              </div>
              {m.products && m.products.length > 0 && (
                <div className="no-scrollbar -mx-1 mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
                  {m.products.map((p) => (
                    <div
                      key={p.id}
                      className="w-[46%] max-w-[180px] shrink-0 snap-start overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 sm:w-auto sm:max-w-none"
                    >
                      <Link href={`/product/${p.slug}`}>
                        <ProductImage
                          imageUrl={p.imageUrl}
                          gradient={p.gradient}
                          emoji={p.emoji}
                          alt={p.title}
                          className="aspect-square sm:aspect-[16/9]"
                          emojiClassName="text-4xl"
                        />
                      </Link>
                      <div className="space-y-1 p-2.5">
                        <Link
                          href={`/product/${p.slug}`}
                          className="line-clamp-2 text-xs font-medium hover:underline"
                        >
                          {p.title}
                        </Link>
                        <Stars rating={p.rating} />
                        <p className="text-[11px] text-neutral-500">
                          {p.shopName}
                          {p.isDigital ? " · Instant" : " · COD ok"}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-brand-700">{formatPrice(p.priceCents)}</span>
                          <button
                            onClick={() => useCart.getState().add(p)}
                            className="flex min-h-[36px] items-center rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700 active:scale-95 sm:min-h-0 sm:px-2.5 sm:py-1"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="no-scrollbar -mx-1 flex shrink-0 snap-x gap-2 overflow-x-auto px-1 py-2.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-3">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            disabled={busy}
            className="flex min-h-[40px] shrink-0 snap-start items-center whitespace-nowrap rounded-full bg-white px-3.5 text-xs font-medium ring-1 ring-neutral-300 hover:bg-brand-50 disabled:opacity-50 sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        className="flex shrink-0 gap-2 pb-[env(safe-area-inset-bottom)]"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for anything — 'gift for mom under $20'…"
          enterKeyHint="send"
          aria-label="Message the AI assistant"
          className="min-h-[52px] min-w-0 flex-1 rounded-full border border-neutral-300 bg-white px-4 text-base outline-none focus:border-brand-500 sm:min-h-0 sm:py-3 sm:text-sm"
        />
        <button
          disabled={busy || !input.trim()}
          className="min-h-[52px] shrink-0 rounded-full bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50 sm:min-h-0 sm:px-6 sm:py-3"
        >
          Send
        </button>
      </form>
    </div>
  );
}

/** Floating AI button + slide-over chat, on every page. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  if (pathname === "/chat") return null;
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 hidden rounded-full bg-neutral-900 px-5 py-3.5 font-semibold text-white shadow-xl transition hover:bg-neutral-700 md:block"
      >
        ✨ Ask AI
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex h-[86vh] w-full max-w-lg flex-col rounded-t-3xl bg-neutral-50 p-4 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-bold">✨ Souqly AI Assistant</h2>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full px-3 py-1 text-lg hover:bg-neutral-200"
                aria-label="Close chat"
              >
                ×
              </button>
            </div>
            <ChatPanel compact />
          </div>
        </div>
      )}
    </>
  );
}
