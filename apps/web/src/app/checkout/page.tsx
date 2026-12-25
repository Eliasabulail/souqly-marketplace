"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatPrice, type Order, type PaymentMethod } from "@ai-store/shared";
import { EmptyState, StatusBadge, inputCls, labelCls } from "@/components/ui";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useShallow } from "zustand/react/shallow";
import { useCart } from "@/stores/cart";

const METHOD_META: Record<PaymentMethod, { icon: string; title: string; blurb: string }> = {
  paddle: { icon: "💳", title: "Paddle", blurb: "Card payment for digital products, delivered instantly." },
  stripe: { icon: "💳", title: "Stripe", blurb: "Card payment for any product." },
  cod: {
    icon: "💵",
    title: "Cash on Delivery",
    blurb: "Pay cash when your parcel arrives. Physical products only.",
  },
};

export default function CheckoutPage() {
  const { items, groups, totalCents, clear, hasDigital, hasPhysical } = useCart(
    useShallow((s) => ({
      items: s.items,
      groups: s.groups,
      totalCents: s.totalCents,
      clear: s.clear,
      hasDigital: s.hasDigital,
      hasPhysical: s.hasPhysical,
    })),
  );
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const [email, setEmail] = useState(user?.email ?? "");
  const [couponCode, setCouponCode] = useState("");
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [cod, setCod] = useState({ name: "", phone: "", address: "", city: "" });
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const methodsInfo = useQuery({
    queryKey: queryKeys.paymentMethods(),
    queryFn: () => ordersAdapter.paymentMethods(),
  });

  const validMethods = useMemo<PaymentMethod[]>(() => {
    const digital = hasDigital();
    const physical = hasPhysical();
    const list: PaymentMethod[] = [];
    if (digital && !physical) list.push("paddle");
    list.push("stripe");
    if (physical && !digital) list.push("cod");
    return list;
  }, [items]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected: PaymentMethod =
    method && validMethods.includes(method)
      ? method
      : validMethods.includes("cod")
        ? "cod"
        : (validMethods[0] ?? "stripe");

  const codFee = selected === "cod" ? (methodsInfo.data?.cod.feeCents ?? 0) : 0;

  const placeOrder = useMutation({
    mutationFn: () =>
      ordersAdapter.createOrder(
        {
          email,
          couponCode: couponCode.trim() || undefined,
          paymentMethod: selected,
          codDetails: selected === "cod" ? cod : undefined,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            personalization: i.personalization,
          })),
        },
        token,
      ),
    onSuccess: async (created) => {
      setOrder(created);
      clear();
      if (created.paymentMethod === "stripe") {
        const session = await ordersAdapter.stripeSession(created.id).catch(() => null);
        if (session?.status === "created" && session.url) {
          window.location.href = session.url;
          return;
        }
        setMessage(
          session?.message ??
            "Stripe is not configured — order saved as pending payment. Use the demo payment button below to test the flow (no real charge).",
        );
      } else if (created.paymentMethod === "paddle") {
        const checkout = await ordersAdapter.paddleCheckout(created.id).catch(() => null);
        setMessage(
          checkout?.status === "created"
            ? "Paddle transaction created — complete payment in the Paddle overlay (client token required on the web app)."
            : (checkout?.message ??
                "Paddle is not configured — order saved as pending payment. Use the demo payment button below to test the flow (no real charge)."),
        );
      } else {
        setMessage(
          "Order placed! The seller will confirm, ship, and collect cash on delivery. Track it in Account → Orders.",
        );
      }
    },
    onError: (e) => setMessage(e instanceof Error ? e.message : "Could not place order."),
  });

  const demoPay = useMutation({
    mutationFn: () => ordersAdapter.demoPay(order!.id),
    onSuccess: (paid) => {
      setOrder(paid);
      setMessage(
        "Demo payment simulated (no real charge). Digital items are delivered; physical items are now paid and awaiting shipment.",
      );
    },
    onError: (e) => setMessage(e instanceof Error ? e.message : "Demo payment failed."),
  });

  if (order) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h1 className="text-2xl font-extrabold">✅ Order {order.id}</h1>
          <p className="mt-1 text-neutral-500">
            {METHOD_META[order.paymentMethod].icon} {METHOD_META[order.paymentMethod].title} · Total{" "}
            {formatPrice(order.totalCents)}
            {order.codFeeCents > 0 ? ` (incl. ${formatPrice(order.codFeeCents)} COD fee)` : ""}
          </p>
          {message && (
            <p className="mt-3 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-700">{message}</p>
          )}
          <div className="mt-5 space-y-4">
            {order.subOrders.map((sub) => (
              <section key={sub.id} className="rounded-2xl bg-neutral-50 p-4 ring-1 ring-black/5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">🏪 {sub.shopName}</p>
                  <StatusBadge status={sub.status} />
                </div>
                <ul className="mt-2 space-y-1 text-sm">
                  {sub.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {i.emoji} {i.title} × {i.quantity}
                      </span>
                      <span className="font-medium">{formatPrice(i.priceCents * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-neutral-500">
                  {sub.isDigital
                    ? "Digital delivery"
                    : `Shipping ${sub.shippingCents === 0 ? "free" : formatPrice(sub.shippingCents)}`}
                  {sub.discountCents > 0 ? ` · Discount −${formatPrice(sub.discountCents)}` : ""}
                </p>
              </section>
            ))}
          </div>
          {order.paymentMethod !== "cod" && order.status === "pending_payment" && (
            <button
              onClick={() => demoPay.mutate()}
              disabled={demoPay.isPending}
              className="mt-5 w-full rounded-xl bg-neutral-900 py-3 font-semibold text-white hover:bg-neutral-700 disabled:opacity-50"
            >
              🧪 Demo: simulate payment (provider not configured, no real charge)
            </button>
          )}
          <div className="mt-5 flex gap-3">
            <Link
              href="/account/orders"
              className="flex-1 rounded-xl bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700"
            >
              Track my orders
            </Link>
            <Link
              href="/"
              className="flex-1 rounded-xl py-3 text-center font-semibold ring-1 ring-neutral-300 hover:bg-neutral-50"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-10">
        <EmptyState emoji="🧺" title="Nothing to check out">
          <p>Your cart is empty.</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
          >
            Browse the marketplace
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="pb-32 pt-4 sm:py-6 md:pb-6">
      <h1 className="text-xl font-extrabold sm:text-3xl">Checkout</h1>
      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[1fr_360px]">
        <form
          id="checkout-form"
          className="space-y-4 sm:space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(null);
            placeOrder.mutate();
          }}
        >
          <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
            <h2 className="mb-3 font-extrabold">Contact</h2>
            <label className={labelCls}>Email for order updates & digital delivery</label>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              enterKeyHint="next"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            {!user && (
              <p className="mt-2 text-sm text-neutral-500">
                Guest checkout works.{" "}
                <Link href="/login" className="font-semibold text-brand-700 hover:underline">
                  Log in
                </Link>{" "}
                to track orders in your account.
              </p>
            )}
          </section>

          <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
            <h2 className="mb-1 font-extrabold">Payment method</h2>
            <p className="mb-3 text-sm text-neutral-500">
              {hasDigital() && hasPhysical()
                ? "Mixed digital + physical cart — Stripe covers both. Split the order to use Paddle (digital) or Cash on Delivery (physical)."
                : hasDigital()
                  ? "Digital products: pay online, delivered instantly."
                  : "Physical products: pay by card or cash when the parcel arrives."}
            </p>
            <div className="space-y-2.5">
              {(Object.keys(METHOD_META) as PaymentMethod[]).map((m) => {
                const valid = validMethods.includes(m);
                const info = methodsInfo.data?.[m];
                const configured =
                  m === "cod" ? true : (info as { configured?: boolean } | undefined)?.configured;
                return (
                  <label
                    key={m}
                    className={`flex min-h-[72px] cursor-pointer items-start gap-3 rounded-2xl p-4 ring-1 transition active:scale-[0.99] ${
                      !valid
                        ? "cursor-not-allowed bg-neutral-50 opacity-50 ring-neutral-200"
                        : selected === m
                          ? "bg-brand-50 ring-2 ring-brand-500"
                          : "ring-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      className="mt-1 h-5 w-5 shrink-0 accent-brand-600"
                      disabled={!valid}
                      checked={selected === m}
                      onChange={() => setMethod(m)}
                    />
                    <span className="flex-1">
                      <span className="flex flex-wrap items-center gap-2 font-bold">
                        <span className="text-xl" aria-hidden>
                          {METHOD_META[m].icon}
                        </span>{" "}
                        {METHOD_META[m].title}
                        {m === "cod" && methodsInfo.data && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                            +{formatPrice(methodsInfo.data.cod.feeCents)} fee
                          </span>
                        )}
                        {valid && !configured && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            Not configured (demo)
                          </span>
                        )}
                        {!valid && (
                          <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-semibold text-neutral-600">
                            Not valid for this cart
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-sm text-neutral-500">
                        {info?.note ?? METHOD_META[m].blurb}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {selected === "cod" && (
              <div className="mt-4 grid gap-3 rounded-2xl bg-emerald-50 p-4 sm:grid-cols-2">
                <p className="font-bold text-emerald-900 sm:col-span-2">
                  💵 Delivery details — pay cash to the courier
                </p>
                <div>
                  <label className={labelCls}>Full name *</label>
                  <input
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.name}
                    onChange={(e) => setCod({ ...cod, name: e.target.value })}
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label className={labelCls}>Phone *</label>
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.phone}
                    onChange={(e) => setCod({ ...cod, phone: e.target.value })}
                    placeholder="+970 59…"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Address *</label>
                  <input
                    required
                    autoComplete="street-address"
                    enterKeyHint="next"
                    className={inputCls}
                    value={cod.address}
                    onChange={(e) => setCod({ ...cod, address: e.target.value })}
                    placeholder="Street, building, landmark"
                  />
                </div>
                <div>
                  <label className={labelCls}>City *</label>
                  <input
                    required
                    autoComplete="address-level2"
                    enterKeyHint="done"
                    className={inputCls}
                    value={cod.city}
                    onChange={(e) => setCod({ ...cod, city: e.target.value })}
                    placeholder="City"
                  />
                </div>
                <p className="self-end text-xs text-emerald-800">
                  The seller confirms your order first, then ships. Refusing the parcel may limit future COD
                  orders.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
            <h2 className="mb-3 font-extrabold">Coupon</h2>
            <input
              className={inputCls}
              autoCapitalize="characters"
              autoCorrect="off"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Try WELCOME10"
            />
          </section>

          {message && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>}
          <button
            disabled={placeOrder.isPending}
            className="hidden w-full rounded-xl bg-brand-600 py-3.5 text-lg font-semibold text-white hover:bg-brand-700 disabled:opacity-50 md:block"
          >
            {placeOrder.isPending
              ? "Placing order…"
              : selected === "cod"
                ? `Place COD order · pay ${formatPrice(totalCents() + codFee)} on delivery`
                : `Place order · ${formatPrice(totalCents())}`}
          </button>
        </form>

        <aside className="h-fit rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5 lg:sticky lg:top-32">
          <h2 className="font-extrabold">Summary by seller</h2>
          <div className="mt-3 space-y-4">
            {groups().map((g) => (
              <div key={g.shopId}>
                <p className="text-sm font-bold">🏪 {g.shopName}</p>
                <ul className="mt-1 space-y-1 text-sm text-neutral-600">
                  {g.items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3">
                      <span className="line-clamp-1">
                        {i.emoji} {i.title} × {i.quantity}
                      </span>
                      <span>{formatPrice(i.priceCents * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 flex justify-between text-sm font-semibold">
                  <span>Subtotal</span>
                  <span>{formatPrice(g.subtotalCents)}</span>
                </p>
              </div>
            ))}
          </div>
          <dl className="mt-4 space-y-1.5 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Items subtotal</dt>
              <dd>{formatPrice(totalCents())}</dd>
            </div>
            {codFee > 0 && (
              <div className="flex justify-between">
                <dt className="text-neutral-500">COD fee</dt>
                <dd>{formatPrice(codFee)}</dd>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold">
              <dt>Total</dt>
              <dd>{formatPrice(totalCents() + codFee)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-neutral-500">
            Shipping and coupon discounts are finalized on the order. Each seller fulfills their part
            separately.
          </p>
        </aside>
      </div>

      {/* Sticky pay bar (mobile). Bottom tab bar is hidden on /checkout,
          so this sits at the very bottom with safe-area padding. */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 px-4 pt-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur md:hidden"
        style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
              {selected === "cod" ? "Pay on delivery" : "Total"}
            </p>
            <p className="truncate text-lg font-extrabold leading-tight">
              {formatPrice(totalCents() + codFee)}
            </p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={placeOrder.isPending}
            className="min-h-[52px] flex-1 rounded-xl bg-brand-600 font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
          >
            {placeOrder.isPending
              ? "Placing order…"
              : selected === "cod"
                ? "Place COD order"
                : `Place order · ${METHOD_META[selected].title}`}
          </button>
        </div>
        {message && <p className="mx-auto mt-1.5 max-w-md truncate text-xs text-red-600">{message}</p>}
      </div>
    </div>
  );
}
