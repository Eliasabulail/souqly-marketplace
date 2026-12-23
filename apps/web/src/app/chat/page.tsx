"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { ChatPanel } from "@/components/ChatPanel";

function ChatInner() {
  const params = useSearchParams();
  const q = params.get("q");
  const shop = params.get("shop") ?? undefined;
  const sentRef = useRef(false);

  // If arrived with ?q= from the hero, auto-ask once by clicking through the panel input.
  useEffect(() => {
    if (!q || sentRef.current) return;
    sentRef.current = true;
    const timer = setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>('input[placeholder^="Ask for anything"]');
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
      setter?.call(input, q);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.form?.requestSubmit();
    }, 350);
    return () => clearTimeout(timer);
  }, [q]);

  return (
    <div className="mx-auto flex h-[calc(100dvh-6.35rem)] max-w-3xl flex-col py-3 md:h-auto md:py-6">
      <h1 className="text-xl font-extrabold sm:text-3xl">✨ AI Shopping Assistant</h1>
      <p className="mt-1 hidden text-neutral-500 sm:block">
        {shop
          ? `Browsing shop "${shop}" — I can also search the whole marketplace.`
          : "I search every seller, compare prices and ratings, and add to your cart. Digital = instant, physical = COD available."}
      </p>
      <div className="mt-3 flex min-h-0 flex-1 flex-col rounded-3xl bg-neutral-100/70 p-3 ring-1 ring-black/5 sm:mt-4 sm:p-4 md:h-[72vh] md:flex-none">
        <ChatPanel shopSlug={shop} compact />
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<p className="py-16 text-center text-neutral-500">Loading assistant…</p>}>
      <ChatInner />
    </Suspense>
  );
}
