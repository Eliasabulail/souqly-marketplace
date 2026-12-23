# Code Quality Baseline — before changes (2026-12-23)

Recorded before any fix in this pass. Pre-existing state, exact results.

## Commands run

| Command          | Result before changes                                                                                                                                                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm build`     | ✅ Pass. Next.js 15.5.31, 23 static pages generated                                                                                                                                                                                                                                                     |
| `pnpm typecheck` | ✅ Pass (shared/api/web). `strict: true` only; no `noUncheckedIndexedAccess`, unused checks off                                                                                                                                                                                                         |
| Lint             | ❌ No ESLint config or script existed. After adding tooling (first run, pre-fix): **33 problems — 15 errors, 18 warnings**. Errors: `no-undef` in `apps/web/public/sw.js` (service-worker globals). Warnings: consistent-type-imports (mostly NestJS DI false positives), 1 `no-console` in seed script |
| Format           | ❌ No Prettier config/script; mixed formatting (compact one-liners in API modules)                                                                                                                                                                                                                      |
| Tests            | ❌ None existed                                                                                                                                                                                                                                                                                         |
| `pnpm audit`     | ❌ Failed to complete: registry audit endpoint `ECONNRESET` (retried twice in this pass). Vulnerabilities unverified — not a pass                                                                                                                                                                       |

## Bundle baseline (First Load JS, `next build` output)

| Route                                         | Before                                |
| --------------------------------------------- | ------------------------------------- |
| Shared by all                                 | 103 kB                                |
| `/` home                                      | 129 kB (route 3.07 kB, force-dynamic) |
| `/product/[slug]`                             | 144 kB                                |
| `/checkout`                                   | 143 kB                                |
| `/chat`                                       | 131 kB                                |
| `/cart`                                       | 128 kB                                |
| `/category/[slug]`, `/search`, `/shop/[slug]` | 139 kB                                |
| `/seller`                                     | 138 kB                                |
| `/platform`                                   | 142 kB                                |

## Code observations before changes

- 34 files with `"use client"`, including whole pages and presentational
  `components/ui.tsx` / `ProductCard.tsx`; Zustand stores carried an
  unnecessary `"use client"`.
- Whole-store Zustand subscriptions in cart/checkout/cart-drawer and
  `useAuth()` destructuring in 5 pages.
- TanStack Query: no defaults (staleTime 0 → refetch on focus/remount),
  ad-hoc query keys inline.
- All API fetches `cache: "no-store"`; catalog pages `force-dynamic`;
  no `loading.tsx` / `error.tsx` / `not-found.tsx`; metadata only in root layout.
- API: `process.env` read in 6 files, no startup validation; no security
  headers, compression, request logging, rate limiting, or consistent
  error shape; external fetches (Stripe/Paddle/OpenRouter/Supabase) had
  **no timeouts**; provider error bodies leaked to clients.
- Validation: most bodies Zod-validated via shared schemas; 6 endpoints
  used untyped body shapes with manual checks (platform status/settings,
  dispute resolve, seller sub-order status, Stripe/Paddle orderId);
  catalog query params parsed by hand (`parseFloat`/`parseInt`, unchecked sort).
- `demoPay` public endpoint: refused only when provider configured —
  a production deploy without keys would let anyone mark orders paid.
- Order/sub-order IDs: 8 hex chars (enumerable, combined with email-match access).
- DB schema indexes: products shop/category, sub_orders shop/order only.
- No pagination offset on product search (limit only, unclamped server-side
  beyond service default).

## Limitations of this baseline

- Single-machine build numbers; no Lighthouse/real-device measurement.
- `pnpm audit` network failure means dependency risk is unknown, not zero.
- Behavior baseline from prior verified smoke suite (68/68, previous pass)
  plus this pass's re-verification.
