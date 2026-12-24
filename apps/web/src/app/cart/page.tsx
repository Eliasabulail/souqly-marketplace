"use client";

import Link from "next/link";
import { formatPrice } from "@ai-store/shared";
import { EmptyState, ProductImage } from "@/components/ui";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

export default function CartPage() {
  const { groups, totalCents, remove, setQuantity, count, hasDigital, hasPhysical } = useCart(
    useShallow((s) => ({
      items: s.items,
      groups: s.groups,
      totalCents: s.totalCents,
      remove: s.remove,
      setQuantity: s.setQuantity,
      count: s.count,
      hasDigital: s.hasDigital,
      hasPhysical: s.hasPhysical,
    })),
  );
  const cartGroups = groups();

  if (cartGroups.length === 0) {
    return (
      <div className="py-10">
        <EmptyState emoji="🛒" title="Your cart is empty">
          <p>Browse the marketplace or let the AI assistant hunt across all sellers for you.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
            >
              Start shopping
            </Link>
            <Link
              href="/chat"
              className="rounded-xl bg-neutral-900 px-5 py-2.5 font-semibold text-white hover:bg-neutral-700"
            >
              ✨ Ask AI
            </Link>
          </div>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="pb-32 pt-4 sm:py-6 md:pb-6">
      <h1 className="text-xl font-extrabold sm:text-3xl">Cart ({count()})</h1>
      <p className="mt-1 text-neutral-500">Grouped by seller — each shop ships (or delivers) its own part.</p>

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4 sm:space-y-6">
          {cartGroups.map((group) => (
            <section
              key={group.shopId}
              className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5"
            >
              <p className="mb-3 font-bold">
                🏪{" "}
                <Link href={`/shop/${group.shopSlug}`} className="hover:underline">
                  {group.shopName}
                </Link>
                <span className="ml-2 text-sm font-normal text-neutral-500">
                  subtotal {formatPrice(group.subtotalCents)}
                </span>
              </p>
              <ul className="space-y-4">
                {group.items.map((item) => (
                  <li key={item.id} className="flex gap-3 sm:gap-4">
                    <ProductImage
                      imageUrl={item.imageUrl}
                      gradient={item.gradient}
                      emoji={item.emoji}
                      alt={item.title}
                      className="h-[72px] w-[72px] shrink-0 rounded-2xl sm:h-20 sm:w-20"
                      emojiClassName="text-4xl"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.slug}`}
                        className="line-clamp-2 font-medium hover:underline"
                      >
                        {item.title}
                      </Link>
                      {Object.entries(item.personalization)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <p key={k} className="text-xs text-neutral-500 capitalize">
                            {k}: {v}
                          </p>
                        ))}
                      <p className="text-xs font-medium text-emerald-600">
                        {item.isDigital
                          ? "⚡ Instant download (Paddle/Stripe)"
                          : "📦 Physical · 💵 COD available"}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="font-extrabold text-brand-700">
                          {formatPrice(item.priceCents * item.quantity)}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm">
                          <button
                            aria-label="Decrease quantity"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-base ring-1 ring-neutral-300 active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span className="min-w-[20px] text-center font-semibold">{item.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-base ring-1 ring-neutral-300 active:scale-95"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </span>
                        <button
                          className="flex min-h-[44px] items-center px-1 text-sm text-red-600 hover:underline"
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

        <aside className="hidden h-fit rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:block lg:sticky lg:top-32">
          <h2 className="font-extrabold">Order summary</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {cartGroups.map((g) => (
              <div key={g.shopId} className="flex justify-between">
                <dt className="text-neutral-500">{g.shopName}</dt>
                <dd className="font-medium">{formatPrice(g.subtotalCents)}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t pt-2 text-base font-extrabold">
              <dt>Subtotal</dt>
              <dd>{formatPrice(totalCents())}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-neutral-500">
            Shipping, coupons and COD fee are calculated at checkout.
          </p>
          {hasDigital() && hasPhysical() && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Mixed digital + physical cart: pay by Stripe, or split into two orders to use Paddle (digital) /
              Cash on Delivery (physical).
            </p>
          )}
          <Link
            href="/checkout"
            className="mt-4 block rounded-xl bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700"
          >
            Go to checkout
          </Link>
          <Link
            href="/"
            className="mt-2 block rounded-xl py-2.5 text-center text-sm font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50"
          >
            Continue shopping
          </Link>
        </aside>
      </div>

      {hasDigital() && hasPhysical() && (
        <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800 md:hidden">
          Mixed digital + physical cart: pay by Stripe, or split into two orders to use Paddle (digital) /
          Cash on Delivery (physical).
        </p>
      )}

      {/* Sticky summary + checkout bar (mobile), above the bottom tab bar. */}
      <div
        className="fixed inset-x-0 z-40 border-t border-neutral-200 bg-white/95 px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur md:hidden"
        style={{ bottom: "calc(var(--bottom-nav-h) + env(safe-area-inset-bottom))" }}
      >
        <p className="mx-auto mb-1.5 max-w-md text-[11px] text-neutral-500">
          Shipping, coupons & COD fee at checkout.
        </p>
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">Subtotal</p>
            <p className="truncate text-lg font-extrabold leading-tight">{formatPrice(totalCents())}</p>
          </div>
          <Link
            href="/checkout"
            className="flex min-h-[52px] flex-1 items-center justify-center rounded-xl bg-brand-600 font-bold text-white transition active:scale-[0.98]"
          >
            Checkout ({count()})
          </Link>
        </div>
      </div>
    </div>
  );
}
