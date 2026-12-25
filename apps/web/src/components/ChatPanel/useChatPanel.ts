import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatPrice, type CartItem, type Product } from "@ai-store/shared";
import { streamChat } from "@/lib/adapters/chat.adapter";
import { useCart } from "@/stores/cart";
import { QUICK_PROMPTS } from "./ChatPanel.constants";
import type { ChatMessageView } from "./ChatPanel.types";

export function useChatPanel(shopSlug?: string) {
  const [messages, setMessages] = useState<ChatMessageView[]>([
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
  function updateLast(patch: (msg: ChatMessageView) => ChatMessageView) {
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
    // Server caps history at 30 turns / 2000 chars; send only the recent
    // window so long conversations keep working instead of failing.
    const history = messages.slice(-20).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
    setMessages((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    try {
      for await (const event of streamChat({ message, history, shopSlug })) {
        if (event.type === "token") {
          updateLast((msg) => ({ ...msg, content: msg.content + event.text }));
        } else if (event.type === "products") {
          updateLast((msg) => ({ ...msg, products: event.products }));
        } else if (event.type === "cart") {
          addItem(event.item as CartItem);
        } else if (event.type === "error") {
          updateLast((msg) => ({
            ...msg,
            content: msg.content ? `${msg.content}\n${event.message}` : event.message,
          }));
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

  return {
    messages: messages.map((m, i) => ({
      ...m,
      displayContent: m.content || (busy && i === messages.length - 1 ? "Searching all sellers…" : ""),
      products: m.products?.map((p) => ({ ...p, priceLabel: formatPrice(p.priceCents) })),
    })),
    input,
    setInput,
    busy,
    bottomRef,
    quickPrompts: QUICK_PROMPTS,
    onSendPrompt: (q: string) => void send(q),
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      void send(input);
    },
    onAddProduct: (p: Product) => useCart.getState().add(p),
  };
}
