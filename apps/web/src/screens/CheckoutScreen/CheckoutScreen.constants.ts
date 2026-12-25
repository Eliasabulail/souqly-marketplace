import type { PaymentMethod } from "@ai-store/shared";

export const METHOD_META: Record<PaymentMethod, { icon: string; title: string; blurb: string }> = {
  paddle: { icon: "💳", title: "Paddle", blurb: "Card payment for digital products, delivered instantly." },
  stripe: { icon: "💳", title: "Stripe", blurb: "Card payment for any product." },
  cod: {
    icon: "💵",
    title: "Cash on Delivery",
    blurb: "Pay cash when your parcel arrives. Physical products only.",
  },
};
