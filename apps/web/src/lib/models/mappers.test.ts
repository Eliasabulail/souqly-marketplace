import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Order, Product, Shop } from "@ai-store/shared";
import { parseChatSseBuffer } from "../adapters/chat.adapter";
import { mapProduct, mapShop } from "./catalog";
import { formatDateLabel, formatMoneyLabel } from "./format";
import { mapOrder } from "./orders";
import { useCart } from "../../stores/cart";

const product = {
  id: "p1",
  shopId: "s1",
  shopSlug: "shop",
  shopName: "Shop",
  slug: "thing",
  title: "Thing",
  description: "A thing",
  categorySlug: "home",
  priceCents: 1299,
  compareAtCents: null,
  currency: "USD",
  stock: 3,
  soldCount: 1200,
  rating: 4.5,
  reviewsCount: 2,
  gradient: "from-orange-500 to-rose-500",
  emoji: "x",
  imageUrl: null,
  images: [],
  deliveryDays: 7,
  isDigital: false,
  freeShipping: false,
  shippingCents: 250,
  attributes: {},
  personalizationFields: [],
  tags: [],
  status: "active",
  createdAt: "2026-01-02T00:00:00.000Z",
} satisfies Product;

describe("format helpers", () => {
  it("formats money and keeps null money null", () => {
    assert.equal(formatMoneyLabel(1299), "$12.99");
    assert.equal(formatMoneyLabel(0), "$0.00");
    assert.equal(formatMoneyLabel(null), null);
    assert.equal(formatMoneyLabel(undefined), null);
  });

  it("formats dates and tolerates null or invalid dates", () => {
    assert.equal(formatDateLabel(null), "");
    assert.equal(formatDateLabel(undefined), "");
    assert.equal(formatDateLabel("not-a-date"), "");
    assert.equal(
      formatDateLabel("2026-01-02T12:00:00.000Z"),
      new Date("2026-01-02T12:00:00.000Z").toLocaleDateString(),
    );
  });
});

describe("catalog mappers", () => {
  it("adds price labels without changing product fields", () => {
    const view = mapProduct(product);
    assert.equal(view.priceCents, 1299);
    assert.equal(view.priceLabel, "$12.99");
    assert.equal(view.compareAtLabel, null);
    assert.equal(view.discountPercent, null);
    assert.equal(view.shippingLabel, "$2.50");
    assert.equal(view.soldCountLabel, (1200).toLocaleString());
  });

  it("computes a discount label when compare-at is higher", () => {
    const view = mapProduct({ ...product, compareAtCents: 2598 });
    assert.equal(view.compareAtLabel, "$25.98");
    assert.equal(view.discountPercent, 50);
  });

  it("adds shop labels and tolerates a missing tagline", () => {
    const shop = {
      id: "s1",
      slug: "shop",
      name: "Shop",
      ownerId: "u1",
      tagline: "",
      brandColor: "#f97316",
      rating: 4,
      reviewsCount: 1,
      salesCount: 2000,
      status: "active",
      createdAt: "2024-03-01T00:00:00.000Z",
    } satisfies Shop;
    const view = mapShop(shop);
    assert.equal(view.salesCountLabel, (2000).toLocaleString());
    assert.equal(view.sellerSinceYear, 2024);
  });
});

describe("order mappers", () => {
  it("adds money and date labels to orders and sub-orders", () => {
    const order = {
      id: "o1",
      buyerId: null,
      email: "buyer@example.com",
      status: "paid",
      subOrders: [
        {
          id: "so1",
          orderId: "o1",
          shopId: "s1",
          shopSlug: "shop",
          shopName: "Shop",
          status: "paid",
          items: [],
          subtotalCents: 1000,
          shippingCents: 0,
          discountCents: 0,
          commissionCents: 100,
          commissionRate: 0.1,
          sellerEarningsCents: 900,
          isDigital: false,
          paymentMethod: "stripe",
          trackingNote: "",
          createdAt: "2026-01-02T12:00:00.000Z",
          updatedAt: "2026-01-02T12:00:00.000Z",
        },
      ],
      itemsCount: 1,
      totalCents: 1000,
      currency: "USD",
      couponCode: null,
      paymentMethod: "stripe",
      codDetails: null,
      codFeeCents: 0,
      paddleTransactionId: null,
      createdAt: "2026-01-02T12:00:00.000Z",
    } satisfies Order;
    const view = mapOrder(order);
    assert.equal(view.totalLabel, "$10.00");
    assert.equal(view.codFeeLabel, "$0.00");
    assert.equal(view.createdAtLabel, new Date(order.createdAt).toLocaleDateString());
    assert.equal(view.subOrders[0]?.sellerEarningsLabel, "$9.00");
    assert.equal(view.subOrders[0]?.commissionLabel, "$1.00");
  });
});

describe("chat stream parsing", () => {
  it("parses complete SSE events and keeps the partial tail", () => {
    const { events, rest } = parseChatSseBuffer(
      'data: {"type":"token","text":"hi"}\n\ndata: {"type":"done","conversationId":"c1","mode":"demo"}\n\ndata: {"type":"tok',
    );
    assert.deepEqual(events, [
      { type: "token", text: "hi" },
      { type: "done", conversationId: "c1", mode: "demo" },
    ]);
    assert.equal(rest, 'data: {"type":"tok');
  });

  it("ignores non-data chunks", () => {
    const { events, rest } = parseChatSseBuffer(": ping\n\n");
    assert.deepEqual(events, []);
    assert.equal(rest, "");
  });
});

describe("audit fixes", () => {
  it("skips malformed SSE events instead of throwing", () => {
    const { events } = parseChatSseBuffer('data: {not json}\n\ndata: {"type":"token","text":"ok"}\n\n');
    assert.deepEqual(events, [{ type: "token", text: "ok" }]);
  });

  it("cart merges repeat adds and clamps quantity to 1..99", () => {
    useCart.setState({ items: [] });
    useCart.getState().add(product, {}, 2);
    useCart.getState().add(product, {}, 3);
    assert.equal(useCart.getState().items.length, 1);
    assert.equal(useCart.getState().items[0]?.quantity, 5);
    assert.equal(useCart.getState().items[0]?.shippingCents, product.shippingCents);
    const id = useCart.getState().items[0]!.id;
    useCart.getState().setQuantity(id, Number.NaN);
    assert.equal(useCart.getState().items[0]?.quantity, 1);
    useCart.getState().setQuantity(id, 500);
    assert.equal(useCart.getState().items[0]?.quantity, 99);
    useCart.setState({ items: [] });
  });
});
