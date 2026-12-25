# Souqly — AI Marketplace

Buyers shop across many sellers; sellers run shops and list products; the
platform takes a commission per sale. An AI shopping agent searches the whole
marketplace, compares products, and adds to cart. Sellers get an AI listing
assistant. Placeholder brand name "Souqly" — rename freely.

**Runs with zero keys** in demo mode: 4 seeded seller shops, 209 products with real photos,
demo accounts, mock AI agent, Cash on Delivery fully working.

**Deploy free + install on iPhone (PWA):** see [DEPLOY.md](DEPLOY.md) —
Render (API) + Vercel (web) free tiers, step by step, with the demo-mode
safety warnings.

## Run it locally (Mac)

Prerequisites: Node.js 20+.

```bash
corepack enable && corepack prepare pnpm@9.15.0 --activate
cd ~/Downloads && unzip ai-marketplace-v2.zip && cd ai-store
pnpm install
pnpm --filter @ai-store/shared build
pnpm dev
```

Then open:

- Marketplace: http://localhost:3000
- AI assistant: http://localhost:3000/chat
- Seller Center: http://localhost:3000/seller
- Platform admin: http://localhost:3000/platform
- API health: http://localhost:3001/health

## Mobile experience

App-style on phones (<768px), desktop unchanged:

- **Bottom tab bar**: Home, Categories, raised center **AI Chat** button,
  Cart with live item badge, Account. Safe-area aware; hidden on `/chat`
  and `/checkout`, which have their own bottom bars (chat input / pay bar).
- Compact sticky header with search + snap-scrolling category chips.
- Home: full-bleed hero, category rail, flash deals as snap-scroll cards,
  2-column product grid with COD / free-shipping badges.
- Product page: full-bleed gallery + sticky Add to Cart / Buy Now bar
  above the tab bar. Cart/checkout: sticky summary + CTA bars, large
  tappable payment radio cards (Paddle / Stripe / Cash on Delivery).
- Chat is full-height with horizontal quick prompts; seller/admin tab
  bars scroll horizontally; stat cards are a 2-column grid.
- 44px+ touch targets, 16px form text (no iOS focus zoom), loading
  skeletons, `viewport-fit=cover` + theme color for installed PWA use.

## Demo accounts (password `demo1234`)

| Role           | Email                     | What to try                                                         |
| -------------- | ------------------------- | ------------------------------------------------------------------- |
| Buyer          | `buyer@demo.souqly.app`   | Orders with per-shop tracking, wishlist, dispute                    |
| Seller         | `seller@demo.souqly.app`  | Giftora Studio — personalized digital gifts                         |
| Seller         | `seller2@demo.souqly.app` | HomeNest Living — home products, COD orders                         |
| Seller         | `seller3@demo.souqly.app` | TechPocket — electronics accessories                                |
| Seller         | `seller4@demo.souqly.app` | StyleSouq — fashion + kids                                          |
| Platform admin | `admin@demo.souqly.app`   | GMV, commission, approve/suspend shops, disputes, payouts, settings |

The login page has one-tap demo buttons. New signups can choose buyer or
seller; new shops start **pending** until the admin approves them
(Platform → Shops → Approve).

## How money flows (read this)

Phase 1 is deliberately honest about Palestine's payment reality:

- **The platform collects payment** and deducts commission (default 10%,
  admin-configurable). Each order splits into **sub-orders per seller** with
  commission and seller earnings calculated per sub-order.
- **Seller payouts are manual**: sellers request a payout from their balance;
  the platform pays by bank transfer outside the app and marks it paid in
  Platform → Payouts. Automatic split payouts need Stripe Connect / PayPal,
  which **do not serve Palestine** — that's why phase 1 is manual.
- **Digital/personalized products first** for online payment; physical
  products lean on Cash on Delivery.

### The three payment methods

1. **Paddle** — card payment, **digital products only** (Paddle is a merchant
   of record for software/digital goods; it does not cover physical goods).
   Env-gated: set `PADDLE_API_KEY` (API) + `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`
   (web). Without keys, checkout shows "not configured" and offers a clearly
   labeled demo payment simulation — it never fakes a real charge.
2. **Stripe** — card payment for any product, env-gated:
   `STRIPE_SECRET_KEY` (API) + `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (web).
   ⚠️ **Stripe accounts are not available to Palestine-based businesses.**
   This only activates with a Stripe-supported-country account/entity.
   Without keys it shows "not configured" (demo simulation available).
3. **Cash on Delivery (COD)** — physical products only, delivery area only.
   Buyer gives name/phone/address/city at checkout. Flow:
   `pending_confirmation → confirmed → shipped → delivered_paid`
   (or `refused`/`cancelled`). The seller confirms, ships, and collects cash;
   **seller earnings are credited only after `delivered_paid`**. A flat COD
   fee (default $2, admin-configurable in Platform → Settings) is charged to
   the buyer and kept by the platform.

Checkout only offers methods valid for the cart: digital-only cart →
Paddle/Stripe; physical-only → Stripe/COD; mixed cart → Stripe (or split
the order). The API enforces the same rules.

## AI features

- **Buyer agent** (chat page + floating ✨ button): searches across all
  sellers, compares products, adds to cart, looks up order status. Tools:
  `search_products`, `get_product`, `compare_products`, `add_to_cart`,
  `get_order_status`. Prices/sellers always come from the catalog — the model
  never invents them.
- **Seller listing assistant**: keywords → title, description, tags
  (Seller Center → Add product).
- **Dispute summaries** for the admin.
- Without `OPENROUTER_API_KEY`, all of this runs in demo/template mode.
  With a key, OpenRouter free models are tried first, then a cheap paid
  fallback. Note OpenRouter free limits: 20 req/min, 50/day, rising to
  1,000/day after a one-time $10 credit purchase.

## Stack

- **Web**: Next.js (App Router) PWA + Tailwind + Zustand (cart/auth) +
  TanStack Query. Installable, offline shell, service worker.
- **API**: NestJS modules — catalog, chat agent (SSE), cart, orders/payments,
  account, seller, platform, auth, health.
- **DB**: Supabase PostgreSQL + pgvector via Drizzle schema
  (`apps/api/src/db/schema.ts`); demo mode is an in-memory seed with the same
  model. Semantic search is keyword-scored in demo; the embedding column is
  ready for pgvector.
- **Auth**: Supabase Auth when configured, demo auth otherwise.
- **Storage**: Supabase Storage to start, Cloudflare R2 when volume grows
  (product images are gradient+emoji placeholders in this build).
- **Repo**: pnpm monorepo — `apps/web`, `apps/api`, `packages/shared`
  (types + Zod schemas shared FE/BE).

## Going real — keys and where they go

Copy `.env.example` to `.env` (API) and `apps/web/.env.local` (web):

| Key                                  | Where | Purpose                                      |
| ------------------------------------ | ----- | -------------------------------------------- |
| `DATABASE_URL`                       | API   | Supabase PostgreSQL connection string        |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`  | API   | Supabase Auth                                |
| `OPENROUTER_API_KEY`                 | API   | Real AI agent + listing assistant            |
| `PADDLE_API_KEY`                     | API   | Paddle transactions (digital only)           |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`    | Web   | Paddle overlay checkout                      |
| `STRIPE_SECRET_KEY`                  | API   | Stripe Checkout sessions                     |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Web   | Stripe.js (future embedded checkout)         |
| `NEXT_PUBLIC_API_URL`                | Web   | API base URL (default http://localhost:3001) |

Database setup with Supabase: create the project, enable the `vector`
extension, push the schema with drizzle-kit, then seed:

```bash
cd apps/api && npx drizzle-kit push   # needs DATABASE_URL
pnpm --filter @ai-store/api seed
```

Note: in this phase the API write paths run on the in-memory data layer even
when `DATABASE_URL` is set (schema + seed are ready; wiring every query to
Postgres + RLS is the next backend phase).

## What's stubbed (honest list)

- Paddle overlay + webhooks (paid → delivery) and Stripe webhook: session/
  transaction creation code is in and env-gated, untested against live APIs.
- Real OpenRouter agent untested live (no key used in this build).
- Product photos are hotlinked demo-catalog images; no upload/storage wiring yet, and seller image URLs are not re-hosted.
- Semantic search is keyword scoring; pgvector column exists.
- Konva personalization editor preview not built; personalization values are
  collected and saved on the order.
- Q&A is a static stub; email/push notifications not built.
- Payouts manual by design (see money flow above).

## Code conventions

Enforced by tooling — run before committing: `pnpm lint`, `pnpm format:check`,
`pnpm typecheck`, `pnpm test`, `pnpm build`.

- **TypeScript strict everywhere** (`tsconfig.base.json`): `strict`,
  `noUncheckedIndexedAccess`, `noUnusedLocals/Parameters`. No explicit `any`.
- **ESLint flat config** (`eslint.config.mjs`) + **Prettier** (110 cols, double
  quotes). Note: `consistent-type-imports` is off for `apps/api` — NestJS DI
  needs runtime class imports that look type-only.
- **Naming:** kebab-case files (NestJS suffixes `.service/.controller/.module`),
  PascalCase components, camelCase functions/vars, UPPER_SNAKE constants.
- **Shared contracts:** types + Zod DTOs live only in `packages/shared`;
  every API input is validated against them, unknown fields stripped.
- **Frontend:** Server Components by default; `"use client"` only on
  interactive leaves. Pages/components call domain adapters in
  `apps/web/src/lib/adapters/` (catalog, orders, auth, account, seller,
  platform, chat) — never raw `fetch()` or endpoint strings. Adapters own
  endpoint paths and map DTOs to view models in `lib/models/` (money/date
  labels, null handling); `lib/http.ts` owns transport, the API base URL,
  the auth header, and error normalization. Catalog reads are cached (60s
  data cache); user-specific data is no-store. TanStack Query keys come from
  `lib/query-keys.ts` factory; Zustand via selectors/`useShallow`, never
  whole-store subscriptions.
- **Component structure:** every component lives in its own folder —
  shared components in `apps/web/src/components/<Name>/`, layouts in
  `apps/web/src/components/layouts/<Name>/`, route screens in
  `apps/web/src/screens/<Name>Screen/` (app `page.tsx`/`layout.tsx` files
  stay thin: route config + render the screen/layout). Each folder has
  `index.tsx` (JSX only — no adapter/fetch/store/query calls, no
  formatting), `use<Name>.ts` (all state, effects, handlers, adapter/query
  calls, derived labels; omitted only when a component has zero logic),
  `<Name>.styles.ts` (every Tailwind class string, semantically named;
  JSX only composes `styles.*` dynamically), plus `<Name>.constants.ts` /
  `<Name>.types.ts` when real constants or non-trivial props exist.
  Server screens (home, categories, category, search, shop) keep data
  loading server-side: their `use<Name>.ts` exports an async
  `get<Name>Data()` loader instead of a React hook, so they stay Server
  Components. Shared form classes and header/footer category links live
  in `components/shared/`. There is no icon module — icons are emoji.
- **Backend:** thin controllers, services own logic, constructor DI.
  `process.env` is read only in `apps/api/src/config/env.ts` (Zod-validated,
  crash-early). Consistent error shape via global filter; request logging;
  rate limits on `/chat` and `/auth`; prices/totals always computed
  server-side from the catalog, never trusted from the client.
- **Money** is integer cents everywhere; timestamps are ISO strings (UTC).
- Audit docs: `CODEBASE_OVERVIEW.md`, `CODE_QUALITY_BASELINE.md`,
  `CODE_QUALITY_AUDIT.md`, `IMPROVEMENT_PLAN.md`, `CODE_QUALITY_FINAL_REPORT.md`.
