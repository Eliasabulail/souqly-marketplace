# Souqly — AI Marketplace Specification

AliExpress-style buy/sell marketplace with AI included. This replaces the
earlier store-builder SaaS direction (Elias clarified 2026-12-23: "I want a
saas website to buy/sell products like aliexpress but need to include AI").

## 1. Model

- **Buyers** shop across all sellers in one catalog, one cart, one checkout.
- **Sellers** run shops, list products, fulfill their part of each order.
- **Platform** (Elias) takes commission per sale (default 10%, configurable),
  approves/suspends shops, moderates listings, resolves disputes, pays
  sellers manually in phase 1.
- **AI everywhere**: buyer shopping agent across the whole catalog, semantic-
  ready search, recommendations, seller listing assistant, dispute summaries.

## 2. Money flow & payments

Platform collects payment, deducts commission, seller payout manual
(bank transfer, recorded in payouts ledger). Split-payment rails
(Stripe Connect/PayPal) do not serve Palestine, so phase 1 is manual.
Digital/personalized products first for online payment.

| Method           | Valid for     | Gate                                  | Notes                                                                                                                                           |
| ---------------- | ------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Paddle           | Digital only  | `PADDLE_API_KEY` + client token       | Merchant of record; no physical goods                                                                                                           |
| Stripe           | Any           | `STRIPE_SECRET_KEY` + publishable key | ⚠️ No Stripe accounts for Palestine-based businesses; needs supported-country entity                                                            |
| Cash on Delivery | Physical only | Always on                             | Name/phone/address; seller confirms → ships → collects; earnings credited only after `delivered_paid`; flat COD fee (default $2, admin setting) |

Checkout offers only methods valid for the cart contents; API enforces the
same. Unconfigured providers show "not configured" with a clearly labeled
demo payment simulation — never a fake charge.

Order status flows:

- Prepaid (Paddle/Stripe): `pending_payment → paid → shipped → delivered → completed`
  (digital: `paid → delivered` instantly).
- COD: `pending_confirmation → confirmed → shipped → delivered_paid`
  (or `refused` / `cancelled`, stock restored).

## 3. Pages

**Buyer storefront**

- Home: search + AI hero, category grid, flash deals with countdown,
  AI recommendations, top sellers, sell CTA
- Category / Search: filters (price, rating, seller, free shipping,
  digital/physical) + sorting (relevance, sold, price, rating, discount)
- Product: gallery placeholder, price/discount, seller card + visit shop,
  delivery estimate, personalization fields, reviews + write review,
  Q&A stub, related products, add to cart / buy now / wishlist
- Shop page: seller storefront, scoped AI chat entry
- AI chat: full page + floating widget, product cards in chat, quick prompts
- Cart: multi-seller, grouped by shop with per-shop subtotals
- Checkout: payment-method selector filtered by cart type, COD form,
  coupon, per-seller summary, order confirmation with sub-order status
- Account: orders with sub-order tracking + progress, cancel, confirm
  receipt, open dispute; wishlist; my reviews; disputes
- Auth: login/signup (buyer or seller), demo accounts
- Sell landing: pitch + create-shop flow (pending approval)

**Seller Center** (`/seller`)

- Dashboard: sales, earnings after commission, commission, orders to
  handle, top products, recent orders
- Products: list, create/edit/delete, AI listing assistant (keywords →
  title/description/tags), digital/physical type, personalization toggle
- Orders: sub-orders with buyer/COD details, commission breakdown,
  status actions (confirm COD, ship, deliver, delivered & cash collected,
  refused, cancel)
- Promotions: shop coupons; flash deals via compare-at price
- Earnings & payouts: available balance (delivered only), pending,
  commission totals, payout request + history, manual-payout explanation
- Shop settings: name, slug, tagline, brand color

**Platform admin** (`/platform`)

- Overview: GMV, commission, orders, buyers, sellers, shops, products,
  open disputes
- Shops: approve pending, suspend/reactivate, per-shop revenue/commission
- Products: moderation (hide/reactivate)
- Orders: all orders with sub-order + commission view
- Disputes: AI summary, resolve/reject
- Payouts: mark manually paid
- Settings: commission rate, COD fee

## 4. AI system

- Agent loop in NestJS, streamed over SSE. Tools: `search_products`
  (marketplace-wide, filters), `get_product`, `compare_products`,
  `add_to_cart`, `get_order_status`. Guardrails: catalog-only products,
  DB prices, confirmation before payment (checkout is a separate step).
- OpenRouter with free-model-first + cheap paid fallback; demo mock agent
  (keyword search) without a key. Free limits: 20/min, 50/day → 1,000/day
  after one-time $10 credits.
- Seller listing assistant + dispute summaries: OpenRouter when keyed,
  deterministic templates in demo.
- Search: keyword scoring now; pgvector `embedding` column ready for
  semantic search with an embeddings provider.

## 5. Data model

users (roles buyer/seller/admin) · shops (seller, slug, rating, status) ·
categories (tree-ready) · products (shop, category, price, compare-at,
stock, sold, rating, digital/physical, shipping, attributes,
personalization fields, embedding) · carts/cart_items (multi-seller) ·
orders + sub_orders per seller (commission, seller earnings, payment
method, COD details/fee, status flow) · order_items · reviews · wishlist ·
coupons (shop or platform) · disputes (AI summary) · payouts ledger ·
conversations/messages · platform_settings (commission, COD fee).

Drizzle schema: `apps/api/src/db/schema.ts`. Demo seed: 4 shops, 24
products across personalized gifts / home / electronics accessories /
fashion accessories / kids, seeded orders/reviews/dispute/payout.

## 6. Stack

Next.js PWA (Zustand + TanStack Query) · NestJS API · Supabase PostgreSQL +
pgvector (Drizzle) · Supabase Auth (demo fallback) · OpenRouter ·
Paddle/Stripe/COD · Supabase Storage → Cloudflare R2 · pnpm monorepo with
shared types/Zod. Hosting target: Vercel (web), Railway/Render (API),
Supabase (DB). PWA first; Capacitor wrap later if app stores matter.

## 7. Phases

- **Now (this build)**: full marketplace loop in demo mode — browse, AI
  chat, multi-seller cart, 3 payment methods (COD live, Paddle/Stripe
  env-gated), seller center, platform admin, commission + manual payouts.
- **Next**: Postgres write paths + RLS, Paddle/Stripe webhooks, image
  uploads (Supabase Storage/R2), Konva personalization editor, embeddings
  semantic search, email/push notifications, Q&A.
- **Later**: automatic payouts if a rail opens for Palestine, custom
  domains per shop, loyalty, Capacitor native wrap, Arabic/RTL.
