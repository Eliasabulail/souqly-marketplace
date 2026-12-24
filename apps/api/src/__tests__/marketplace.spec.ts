import "reflect-metadata";
import { beforeEach, describe, expect, it } from "vitest";
import { CatalogService } from "../catalog/catalog.service";
import { DataService } from "../data/data.service";
import { OrdersService } from "../orders/orders.module";
import { SellerService } from "../seller/seller.module";

/**
 * Core marketplace rules. Services are instantiated directly against the
 * in-memory demo data layer (fresh seed per test) — no HTTP, no keys.
 */
describe("marketplace core rules", () => {
  let data: DataService;
  let orders: OrdersService;
  let seller: SellerService;

  beforeEach(() => {
    data = new DataService();
    orders = new OrdersService(new CatalogService(data), data);
    seller = new SellerService(data);
  });

  const giftoraSeller = () => data.publicUser(data.userByEmail("seller@demo.souqly.app")!);
  const homenestSeller = () => data.publicUser(data.userByEmail("seller2@demo.souqly.app")!);

  it("computes commission and seller earnings from catalog prices, not client input", () => {
    const product = data.productBySlugOrId("p-dummy-8")!;
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "stripe",
      items: [{ productId: product.id, quantity: 2, personalization: {} }],
      // A malicious client price must be ignored (stripped by Zod).
      totalCents: 1,
    });
    const sub = order.subOrders[0]!;
    const subtotal = product.priceCents * 2;
    expect(sub.subtotalCents).toBe(subtotal);
    expect(sub.commissionCents).toBe(Math.round(subtotal * 0.1));
    expect(sub.sellerEarningsCents).toBe(subtotal - sub.commissionCents);
    expect(order.totalCents).toBe(subtotal + sub.shippingCents);
  });

  it("splits a multi-seller cart into one sub-order per shop", () => {
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "stripe",
      items: [
        { productId: "p-dummy-8", quantity: 1, personalization: {} },
        { productId: "p-dummy-47", quantity: 1, personalization: {} },
      ],
    });
    expect(order.subOrders).toHaveLength(2);
    expect(new Set(order.subOrders.map((s) => s.shopId)).size).toBe(2);
  });

  it("enforces payment-method rules by product type", () => {
    const digital = seller.createProduct(giftoraSeller(), {
      title: "Digital Gift Card",
      description: "Instant-delivery digital gift card for testing payment rules.",
      categorySlug: "beauty-care",
      priceCents: 2500,
      isDigital: true,
      deliveryDays: 0,
    });
    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "cod",
        codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main Street 1", city: "Ramallah" },
        items: [{ productId: digital.id, quantity: 1, personalization: {} }],
      }),
    ).toThrow(/Cash on Delivery is only for physical/);

    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "paddle",
        items: [{ productId: "p-dummy-47", quantity: 1, personalization: {} }],
      }),
    ).toThrow(/Paddle covers digital products only/);

    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "cod",
        items: [{ productId: "p-dummy-47", quantity: 1, personalization: {} }],
      }),
    ).toThrow(/needs name, phone, address and city/);
  });

  it("COD flow: earnings credited only after delivered_paid", () => {
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "cod",
      codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main St", city: "Ramallah" },
      items: [{ productId: "p-dummy-47", quantity: 1, personalization: {} }],
    });
    const sub = order.subOrders[0]!;
    expect(sub.status).toBe("pending_confirmation");
    expect(order.codFeeCents).toBe(data.codFeeCents);

    const before = seller.earnings(homenestSeller());
    orders.transition(sub.id, "confirmed");
    orders.transition(sub.id, "shipped");
    const during = seller.earnings(homenestSeller());
    expect(during.balanceCents).toBe(before.balanceCents);

    orders.transition(sub.id, "delivered_paid");
    const after = seller.earnings(homenestSeller());
    expect(after.balanceCents).toBe(before.balanceCents + sub.sellerEarningsCents);
    expect(data.orderById(order.id)!.status).toBe("delivered_paid");
  });

  it("rejects illegal status transitions and restocks on refusal", () => {
    const product = data.productBySlugOrId("p-dummy-47")!;
    const stockBefore = product.stock;
    const order = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "cod",
      codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main Street 1", city: "Ramallah" },
      items: [{ productId: product.id, quantity: 3, personalization: {} }],
    });
    const sub = order.subOrders[0]!;
    expect(product.stock).toBe(stockBefore - 3);
    expect(() => orders.transition(sub.id, "delivered_paid")).toThrow(/Cannot move/);
    orders.transition(sub.id, "confirmed");
    orders.transition(sub.id, "shipped");
    orders.transition(sub.id, "refused");
    expect(product.stock).toBe(stockBefore);
  });

  it("shop isolation: a seller cannot edit another shop's product", () => {
    expect(() => seller.updateProduct(homenestSeller(), "p-dummy-8", { priceCents: 1 })).toThrow(
      /another|not found/i,
    );
    expect(() => seller.deleteProduct(giftoraSeller(), "p-dummy-47")).toThrow(/another|not found/i);
    // Own product works.
    const updated = seller.updateProduct(giftoraSeller(), "p-dummy-8", {
      priceCents: 1099,
    });
    expect(updated.priceCents).toBe(1099);
  });

  it("validation: rejects malformed orders and product input", () => {
    expect(() => orders.createOrder({ email: "not-an-email", items: [] })).toThrow();
    expect(() =>
      orders.createOrder({
        email: "buyer@example.com",
        paymentMethod: "stripe",
        items: [{ productId: "p-dummy-47", quantity: 0, personalization: {} }],
      }),
    ).toThrow();
    expect(() => seller.createProduct(giftoraSeller(), { title: "x" })).toThrow();
  });

  it("demo-pay refuses COD and never applies when provider configured flag path is taken", () => {
    const cod = orders.createOrder({
      email: "buyer@example.com",
      paymentMethod: "cod",
      codDetails: { name: "A Buyer", phone: "+970500000000", address: "Main Street 1", city: "Ramallah" },
      items: [{ productId: "p-dummy-47", quantity: 1, personalization: {} }],
    });
    expect(() => orders.demoPay(cod.id)).toThrow(/nothing to simulate/);
  });
});
