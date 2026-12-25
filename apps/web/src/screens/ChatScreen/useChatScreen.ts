import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

export function useChatScreen() {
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

  return {
    shop,
    subtitle: shop
      ? `Browsing shop "${shop}" — I can also search the whole marketplace.`
      : "I search every seller, compare prices and ratings, and add to your cart. Digital = instant, physical = COD available.",
  };
}
