import type {
  AuthUser,
  Category,
  Coupon,
  Dispute,
  Order,
  Payout,
  Product,
  Review,
  Shop,
  SubOrder,
} from "@ai-store/shared";
import { DEFAULT_COMMISSION_RATE } from "@ai-store/shared";
import { realSeedCategories, realSeedProducts } from "./seed-real";

/* Demo seed for the marketplace. 4 seller shops, 209 products with real
 * photos from free mock-data sources, seeded orders/reviews so buyer,
 * seller and admin dashboards have real data. */

export interface SeedUser extends AuthUser {
  password: string;
}

const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

export const seedUsers: SeedUser[] = [
  {
    id: "user-admin",
    email: "admin@demo.souqly.app",
    password: "demo1234",
    displayName: "Elias (Platform Owner)",
    roles: ["buyer", "seller", "admin"],
  },
  {
    id: "user-buyer",
    email: "buyer@demo.souqly.app",
    password: "demo1234",
    displayName: "Demo Buyer",
    roles: ["buyer"],
  },
  {
    id: "user-seller-giftora",
    email: "seller@demo.souqly.app",
    password: "demo1234",
    displayName: "Layla — Giftora Studio",
    roles: ["buyer", "seller"],
  },
  {
    id: "user-seller-homenest",
    email: "seller2@demo.souqly.app",
    password: "demo1234",
    displayName: "Omar — HomeNest Living",
    roles: ["buyer", "seller"],
  },
  {
    id: "user-seller-techpocket",
    email: "seller3@demo.souqly.app",
    password: "demo1234",
    displayName: "Chen — TechPocket",
    roles: ["buyer", "seller"],
  },
  {
    id: "user-seller-stylesouq",
    email: "seller4@demo.souqly.app",
    password: "demo1234",
    displayName: "Mira — StyleSouq",
    roles: ["buyer", "seller"],
  },
];

export const seedCategories: Category[] = [
  {
    id: "cat-home",
    slug: "home-living",
    name: "Home & Living",
    description: "Kitchen, lighting and decor upgrades for every room.",
    emoji: "🏠",
    parentSlug: null,
  },
  {
    id: "cat-electronics",
    slug: "electronics-accessories",
    name: "Electronics Accessories",
    description: "Chargers, cables, stands and gadgets that make your devices better.",
    emoji: "🔌",
    parentSlug: null,
  },
  {
    id: "cat-fashion",
    slug: "fashion-accessories",
    name: "Fashion Accessories",
    description: "Bags, watches, sunglasses and finishing touches.",
    emoji: "👜",
    parentSlug: null,
  },
  ...realSeedCategories,
];

export const seedShops: [Shop, Shop, Shop, Shop] = [
  {
    id: "shop-giftora",
    slug: "giftora-studio",
    name: "Giftora Studio",
    ownerId: "user-seller-giftora",
    tagline: "Beauty, fragrance and gift-ready essentials.",
    brandColor: "#7c3aed",
    rating: 4.9,
    reviewsCount: 5210,
    salesCount: 18400,
    status: "active",
    createdAt: daysAgo(210),
  },
  {
    id: "shop-homenest",
    slug: "homenest-living",
    name: "HomeNest Living",
    ownerId: "user-seller-homenest",
    tagline: "Small home upgrades with big everyday payoff.",
    brandColor: "#059669",
    rating: 4.7,
    reviewsCount: 8930,
    salesCount: 31200,
    status: "active",
    createdAt: daysAgo(340),
  },
  {
    id: "shop-techpocket",
    slug: "techpocket",
    name: "TechPocket",
    ownerId: "user-seller-techpocket",
    tagline: "Phone and desk accessories, tested before we list them.",
    brandColor: "#2563eb",
    rating: 4.6,
    reviewsCount: 12480,
    salesCount: 52900,
    status: "active",
    createdAt: daysAgo(410),
  },
  {
    id: "shop-stylesouq",
    slug: "stylesouq",
    name: "StyleSouq",
    ownerId: "user-seller-stylesouq",
    tagline: "Fashion, shoes and accessories at souq prices.",
    brandColor: "#db2777",
    rating: 4.5,
    reviewsCount: 6640,
    salesCount: 22100,
    status: "active",
    createdAt: daysAgo(160),
  },
];

type SeedProductInput = Partial<Product> &
  Pick<
    Product,
    "id" | "slug" | "title" | "description" | "categorySlug" | "priceCents" | "gradient" | "emoji" | "tags"
  >;

function product(shop: Shop, p: SeedProductInput): Product {
  return {
    shopId: shop.id,
    shopSlug: shop.slug,
    shopName: shop.name,
    compareAtCents: null,
    currency: "USD",
    stock: 500,
    soldCount: 1000,
    rating: 4.7,
    reviewsCount: 300,
    deliveryDays: 9,
    isDigital: false,
    freeShipping: false,
    shippingCents: 299,
    attributes: {},
    imageUrl: null,
    images: [],
    personalizationFields: [],
    status: "active",
    createdAt: daysAgo(60),
    ...p,
  };
}

/* Real-photo catalog (SceneSKU items lead). */
export const seedProducts: Product[] = realSeedProducts.map((real) => {
  const shop = seedShops.find((candidate) => candidate.slug === real.shopSlug)!;
  const { shopSlug: _shopSlug, ...input } = real;
  return product(shop, input);
});

export const seedReviews: Review[] = [
  {
    id: "rev-1",
    productId: "p-dummy-8",
    userId: "user-buyer",
    authorName: "Sara M.",
    rating: 5,
    title: "Beautiful fragrance",
    body: "Bought it as a gift, arrived sealed and exactly as pictured. The scent lasts all day.",
    verified: true,
    createdAt: daysAgo(6),
  },
  {
    id: "rev-2",
    productId: "p-dummy-8",
    userId: "user-buyer",
    authorName: "Daniel K.",
    rating: 5,
    title: "Last-minute lifesaver",
    body: "Ordered for a birthday, delivery was quick and the packaging looked premium.",
    verified: true,
    createdAt: daysAgo(12),
  },
  {
    id: "rev-3",
    productId: "p-dummy-100",
    userId: "user-buyer",
    authorName: "Yousef A.",
    rating: 4,
    title: "Great for the price",
    body: "Sound is clear, case lasts the week. Pairing took seconds.",
    verified: true,
    createdAt: daysAgo(4),
  },
  {
    id: "rev-4",
    productId: "p-dummy-47",
    userId: "user-buyer",
    authorName: "Lena P.",
    rating: 5,
    title: "Room transformed",
    body: "Warm light, solid base, looks much more expensive than it is.",
    verified: true,
    createdAt: daysAgo(9),
  },
  {
    id: "rev-5",
    productId: "p-scene-1",
    userId: "user-buyer",
    authorName: "Mariam H.",
    rating: 5,
    title: "Fits beautifully",
    body: "Fabric feels soft and the pleats sit nicely. True to the photos.",
    verified: true,
    createdAt: daysAgo(3),
  },
  {
    id: "rev-6",
    productId: "p-dummy-6",
    userId: "user-buyer",
    authorName: "Tom R.",
    rating: 5,
    title: "Clean everyday scent",
    body: "Light and fresh, perfect for daily wear. Bottle looks great too.",
    verified: true,
    createdAt: daysAgo(15),
  },
];

export const seedCoupons: Coupon[] = [
  {
    id: "cpn-welcome",
    shopId: null,
    shopName: null,
    code: "WELCOME10",
    percentOff: 10,
    description: "10% off your first marketplace order",
    active: true,
    expiresAt: null,
    createdAt: daysAgo(90),
  },
  {
    id: "cpn-giftora",
    shopId: "shop-giftora",
    shopName: "Giftora Studio",
    code: "GIFT15",
    percentOff: 15,
    description: "15% off Giftora Studio beauty and fragrance",
    active: true,
    expiresAt: null,
    createdAt: daysAgo(30),
  },
  {
    id: "cpn-tech",
    shopId: "shop-techpocket",
    shopName: "TechPocket",
    code: "TECH5",
    percentOff: 5,
    description: "5% off TechPocket accessories",
    active: true,
    expiresAt: null,
    createdAt: daysAgo(20),
  },
];

function subOrder(
  partial: Partial<SubOrder> &
    Pick<
      SubOrder,
      "id" | "orderId" | "shopId" | "shopSlug" | "shopName" | "status" | "items" | "subtotalCents"
    >,
): SubOrder {
  const shippingCents = partial.shippingCents ?? 0;
  const discountCents = partial.discountCents ?? 0;
  const commissionCents = Math.round((partial.subtotalCents - discountCents) * DEFAULT_COMMISSION_RATE);
  return {
    shippingCents,
    discountCents,
    commissionCents,
    commissionRate: DEFAULT_COMMISSION_RATE,
    sellerEarningsCents: partial.subtotalCents + shippingCents - discountCents - commissionCents,
    isDigital: false,
    paymentMethod: "stripe",
    trackingNote: "",
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
    ...partial,
  };
}

export const seedOrders: Order[] = [
  {
    id: "order-seed-1",
    buyerId: "user-buyer",
    email: "buyer@demo.souqly.app",
    status: "delivered",
    itemsCount: 2,
    totalCents: 8999 + 12999,
    currency: "USD",
    couponCode: null,
    paymentMethod: "stripe",
    codDetails: null,
    codFeeCents: 0,
    paddleTransactionId: null,
    createdAt: daysAgo(8),
    subOrders: [
      subOrder({
        id: "sub-seed-1a",
        orderId: "order-seed-1",
        shopId: "shop-giftora",
        shopSlug: "giftora-studio",
        shopName: "Giftora Studio",
        status: "delivered",
        subtotalCents: 8999,
        createdAt: daysAgo(8),
        updatedAt: daysAgo(3),
        items: [
          {
            productId: "p-dummy-8",
            title: "Dior J'adore",
            priceCents: 8999,
            quantity: 1,
            gradient: "from-orange-500 to-amber-400",
            emoji: "🌸",
            imageUrl: "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp",
            personalization: {},
          },
        ],
      }),
      subOrder({
        id: "sub-seed-1b",
        orderId: "order-seed-1",
        shopId: "shop-techpocket",
        shopSlug: "techpocket",
        shopName: "TechPocket",
        status: "delivered",
        subtotalCents: 12999,
        createdAt: daysAgo(8),
        updatedAt: daysAgo(2),
        items: [
          {
            productId: "p-dummy-100",
            title: "Apple Airpods",
            priceCents: 12999,
            quantity: 1,
            gradient: "from-violet-500 to-fuchsia-500",
            emoji: "🔌",
            imageUrl:
              "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
            personalization: {},
          },
        ],
      }),
    ],
  },
  {
    id: "order-seed-2",
    buyerId: "user-buyer",
    email: "buyer@demo.souqly.app",
    status: "shipped",
    itemsCount: 1,
    totalCents: 4999 - 500 + 200,
    currency: "USD",
    couponCode: "WELCOME10",
    paymentMethod: "cod",
    codDetails: { name: "Demo Buyer", phone: "+970599000000", address: "Main Street 12", city: "Ramallah" },
    codFeeCents: 200,
    paddleTransactionId: null,
    createdAt: daysAgo(3),
    subOrders: [
      subOrder({
        id: "sub-seed-2a",
        orderId: "order-seed-2",
        shopId: "shop-homenest",
        shopSlug: "homenest-living",
        shopName: "HomeNest Living",
        status: "shipped",
        paymentMethod: "cod",
        subtotalCents: 4999,
        discountCents: 500,
        trackingNote: "Handed to carrier, tracking by email.",
        createdAt: daysAgo(3),
        updatedAt: daysAgo(1),
        items: [
          {
            productId: "p-dummy-47",
            title: "Table Lamp",
            priceCents: 4999,
            quantity: 1,
            gradient: "from-cyan-500 to-sky-400",
            emoji: "🪴",
            imageUrl: "https://cdn.dummyjson.com/product-images/home-decoration/table-lamp/thumbnail.webp",
            personalization: {},
          },
        ],
      }),
    ],
  },
  {
    id: "order-seed-3",
    buyerId: null,
    email: "guest@example.com",
    status: "paid",
    itemsCount: 3,
    totalCents: 4999 + 299 + 2 * 1499 + 299,
    currency: "USD",
    couponCode: null,
    paymentMethod: "stripe",
    codDetails: null,
    codFeeCents: 0,
    paddleTransactionId: null,
    createdAt: daysAgo(1),
    subOrders: [
      subOrder({
        id: "sub-seed-3a",
        orderId: "order-seed-3",
        shopId: "shop-giftora",
        shopSlug: "giftora-studio",
        shopName: "Giftora Studio",
        status: "paid",
        subtotalCents: 4999,
        shippingCents: 299,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
        items: [
          {
            productId: "p-dummy-6",
            title: "Calvin Klein CK One",
            priceCents: 4999,
            quantity: 1,
            gradient: "from-pink-500 to-rose-400",
            emoji: "🌸",
            imageUrl:
              "https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
            personalization: {},
          },
        ],
      }),
      subOrder({
        id: "sub-seed-3b",
        orderId: "order-seed-3",
        shopId: "shop-techpocket",
        shopSlug: "techpocket",
        shopName: "TechPocket",
        status: "paid",
        subtotalCents: 2998,
        shippingCents: 299,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
        items: [
          {
            productId: "p-dummy-110",
            title: "Selfie Lamp with iPhone",
            priceCents: 1499,
            quantity: 2,
            gradient: "from-violet-500 to-fuchsia-500",
            emoji: "🔌",
            imageUrl:
              "https://cdn.dummyjson.com/product-images/mobile-accessories/selfie-lamp-with-iphone/thumbnail.webp",
            personalization: {},
          },
        ],
      }),
    ],
  },
  {
    id: "order-seed-4",
    buyerId: "user-buyer",
    email: "buyer@demo.souqly.app",
    status: "delivered",
    itemsCount: 1,
    totalCents: 7500,
    currency: "USD",
    couponCode: null,
    paymentMethod: "stripe",
    codDetails: null,
    codFeeCents: 0,
    paddleTransactionId: null,
    createdAt: daysAgo(6),
    subOrders: [
      subOrder({
        id: "sub-seed-4a",
        orderId: "order-seed-4",
        shopId: "shop-stylesouq",
        shopSlug: "stylesouq",
        shopName: "StyleSouq",
        status: "delivered",
        subtotalCents: 7500,
        createdAt: daysAgo(6),
        updatedAt: daysAgo(2),
        items: [
          {
            productId: "p-scene-1",
            title: "Elegant Stand Collar Dress",
            priceCents: 7500,
            quantity: 1,
            gradient: "from-sky-500 to-teal-500",
            emoji: "👗",
            imageUrl:
              "https://cdn.scenesku.com/scene-packs/ae9a5b6d-727d-4dcc-8b99-7c07b701b5be/7de6ab66-478b-45da-888b-79a1049dee01.webp",
            personalization: {},
          },
        ],
      }),
    ],
  },
];

export const seedDisputes: Dispute[] = [
  {
    id: "dispute-seed-1",
    orderId: "order-seed-1",
    subOrderId: "sub-seed-1b",
    buyerId: "user-buyer",
    shopId: "shop-techpocket",
    shopName: "TechPocket",
    reason: "Item arrived with damaged case",
    description:
      "Airpods work but the charging case lid is cracked. I would like a partial refund or replacement case.",
    status: "open",
    aiSummary:
      "Buyer reports cracked charging-case lid on delivered Airpods; product functional. Requesting partial refund or replacement. Suggested: ask seller for replacement part or 20% refund.",
    resolutionNote: "",
    createdAt: daysAgo(2),
  },
];

export const seedPayouts: Payout[] = [
  {
    id: "payout-seed-1",
    shopId: "shop-giftora",
    amountCents: 8099,
    status: "manual",
    note: "Manual payout recorded by platform (phase 1).",
    createdAt: daysAgo(7),
  },
];

export const seedWishlist: Array<{ userId: string; productId: string }> = [
  { userId: "user-buyer", productId: "p-scene-12" },
  { userId: "user-buyer", productId: "p-dummy-98" },
];
