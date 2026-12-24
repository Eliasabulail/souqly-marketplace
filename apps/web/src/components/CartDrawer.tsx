"use client";

import Link from "next/link";
import { formatPrice } from "@ai-store/shared";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";
import { ProductImage } from "./ui";

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, groups, totalCents, remove, setQuantity, count } = useCart(
    useShallow((s) => ({
      items: s.items,
      drawerOpen: s.drawerOpen,
      setDrawerOpen: s.setDrawerOpen,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
    })),
  );
  if (!drawerOpen) return null;
  const cartGroups = groups();
  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-black/40 sm:block"
      onClick={() => setDrawerOpen(false)}
    >
      <aside
        className="flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-white shadow-2xl sm:absolute sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-bold">🛒 Cart ({count()})</h2>
          <button
            onClick={() => setDrawerOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-xl hover:bg-neutral-100"
            aria-label="Close cart"
          >
            ×
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {cartGroups.length === 0 && (
            <p className="py-10 text-center text-neutral-500">
              Your cart is empty. Ask the AI assistant to find something across all sellers.
            </p>
          )}
          {cartGroups.map((group) => (
            <section key={group.shopId}>
              <p className="mb-2 text-sm font-bold">
                🏪 {group.shopName}
                <span className="ml-2 font-normal text-neutral-500">
                  subtotal {formatPrice(group.subtotalCents)}
                </span>
              </p>
              <ul className="space-y-3">
                {group.items.map((item) => (
                  <li key={item.id} className="flex gap-3 rounded-2xl bg-neutral-50 p-3 ring-1 ring-black/5">
                    <ProductImage
                      imageUrl={item.imageUrl}
                      gradient={item.gradient}
                      emoji={item.emoji}
                      alt={item.title}
                      className="h-16 w-16 shrink-0 rounded-xl"
                      emojiClassName="text-3xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
                      {Object.entries(item.personalization)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <p key={k} className="text-xs text-neutral-500 capitalize">
                            {k}: {v}
                          </p>
                        ))}
                      <p className="text-xs text-emerald-600">
                        {item.isDigital ? "⚡ Instant download" : "💵 COD available"}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3">
                        <span className="font-extrabold text-brand-700">
                          {formatPrice(item.priceCents * item.quantity)}
                        </span>
                        <span className="flex items-center gap-1 text-sm">
                          <button
                            aria-label="Decrease quantity"
                            className="flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-neutral-300 active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span className="min-w-[20px] text-center font-semibold">{item.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            className="flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-neutral-300 active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </span>
                        <button
                          className="flex min-h-[44px] items-center px-1 text-xs text-red-600 hover:underline"
                          onClick={() => remove(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {cartGroups.length > 0 && (
          <div
            className="border-t px-5 pt-4"
            style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
          >
            <div className="mb-3 flex justify-between font-bold">
              <span>Total (before shipping/fees)</span>
              <span>{formatPrice(totalCents())}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[52px] items-center justify-center rounded-xl bg-brand-600 font-bold text-white hover:bg-brand-700"
            >
              Checkout
            </Link>
            <p className="mt-2 text-center text-xs text-neutral-500">
              Items ship per seller. Digital = Paddle/Stripe · Physical = Stripe or Cash on Delivery.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
