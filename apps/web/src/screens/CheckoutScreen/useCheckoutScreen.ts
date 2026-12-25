import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { formatPrice, type Order, type PaymentMethod } from "@ai-store/shared";
import { useShallow } from "zustand/react/shallow";
import { ordersAdapter } from "@/lib/adapters/orders.adapter";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { METHOD_META } from "./CheckoutScreen.constants";
import type { CodFormState } from "./CheckoutScreen.types";

export function useCheckoutScreen() {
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
  // Auth rehydrates after mount; fill the email once the user appears
  // (without overwriting anything the buyer typed).
  useEffect(() => {
    if (user?.email) setEmail((current) => current || user.email);
  }, [user?.email]);
  const [couponCode, setCouponCode] = useState("");
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [cod, setCod] = useState<CodFormState>({ name: "", phone: "", address: "", city: "" });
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
  // Server charges shipping once per product line (not per unit); mirror
  // that here so the displayed total matches the order total. Old
  // persisted carts may lack shipping fields — treated as 0/free.
  const shippingCents = items.reduce(
    (sum, i) => sum + (i.isDigital || i.freeShipping ? 0 : (i.shippingCents ?? 0)),
    0,
  );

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

  return {
    order: order
      ? {
          ...order,
          methodIcon: METHOD_META[order.paymentMethod].icon,
          methodTitle: METHOD_META[order.paymentMethod].title,
          totalLabel: formatPrice(order.totalCents),
          codFeeNote: order.codFeeCents > 0 ? ` (incl. ${formatPrice(order.codFeeCents)} COD fee)` : "",
          subOrders: order.subOrders.map((sub) => ({
            ...sub,
            items: sub.items.map((i) => ({
              ...i,
              lineTotalLabel: formatPrice(i.priceCents * i.quantity),
            })),
            shippingLine: sub.isDigital
              ? "Digital delivery"
              : `Shipping ${sub.shippingCents === 0 ? "free" : formatPrice(sub.shippingCents)}`,
            discountNote: sub.discountCents > 0 ? ` · Discount −${formatPrice(sub.discountCents)}` : "",
          })),
        }
      : null,
    isEmpty: items.length === 0,
    user,
    email,
    setEmail,
    couponCode,
    setCouponCode,
    cod,
    setCodField: <K extends keyof CodFormState>(key: K, value: CodFormState[K]) =>
      setCod((c) => ({ ...c, [key]: value })),
    message,
    paymentBlurb:
      hasDigital() && hasPhysical()
        ? "Mixed digital + physical cart — Stripe covers both. Split the order to use Paddle (digital) or Cash on Delivery (physical)."
        : hasDigital()
          ? "Digital products: pay online, delivered instantly."
          : "Physical products: pay by card or cash when the parcel arrives.",
    methodOptions: (Object.keys(METHOD_META) as PaymentMethod[]).map((m) => {
      const info = methodsInfo.data?.[m];
      return {
        value: m,
        icon: METHOD_META[m].icon,
        title: METHOD_META[m].title,
        valid: validMethods.includes(m),
        selected: selected === m,
        configured: m === "cod" ? true : (info as { configured?: boolean } | undefined)?.configured,
        feeLabel: m === "cod" && methodsInfo.data ? formatPrice(methodsInfo.data.cod.feeCents) : null,
        note: info?.note ?? METHOD_META[m].blurb,
      };
    }),
    onSelectMethod: (m: PaymentMethod) => setMethod(m),
    showCodForm: selected === "cod",
    groups: groups().map((g) => ({
      ...g,
      subtotalLabel: formatPrice(g.subtotalCents),
      items: g.items.map((i) => ({
        ...i,
        lineTotalLabel: formatPrice(i.priceCents * i.quantity),
      })),
    })),
    totalLabel: formatPrice(totalCents()),
    shippingLabel: shippingCents === 0 ? "Free" : formatPrice(shippingCents),
    codFeeLabel: formatPrice(codFee),
    showCodFee: codFee > 0,
    grandTotalLabel: formatPrice(totalCents() + shippingCents + codFee),
    placeOrderPending: placeOrder.isPending,
    submitLabel: placeOrder.isPending
      ? "Placing order…"
      : selected === "cod"
        ? `Place COD order · pay ${formatPrice(totalCents() + shippingCents + codFee)} on delivery`
        : `Place order · ${formatPrice(totalCents() + shippingCents)}`,
    mobileTotalCaption: selected === "cod" ? "Pay on delivery" : "Total",
    mobileSubmitLabel: placeOrder.isPending
      ? "Placing order…"
      : selected === "cod"
        ? "Place COD order"
        : `Place order · ${METHOD_META[selected].title}`,
    onSubmit: (e: FormEvent) => {
      e.preventDefault();
      if (placeOrder.isPending) return;
      setMessage(null);
      placeOrder.mutate();
    },
    showDemoPay: Boolean(order && order.paymentMethod !== "cod" && order.status === "pending_payment"),
    demoPayPending: demoPay.isPending,
    onDemoPay: () => demoPay.mutate(),
  };
}
