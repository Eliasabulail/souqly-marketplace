# Code Quality Final Report — conventions + performance + audit pass

Date: 2026-12-23. Scope: code quality, security hardening, measured
performance. No product features or UI design changes; demo mode still
runs with zero keys.

## Before vs after (measured)

| Metric                          | Before                                                             | After                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Home First Load JS              | 129 kB                                                             | **110 kB (−19 kB, −15%)**                                                                                                     |
| Home route size                 | 3.07 kB                                                            | 2 kB                                                                                                                          |
| Shared First Load JS            | 103 kB                                                             | 103 kB (unchanged)                                                                                                            |
| `/checkout` First Load          | 143 kB                                                             | 143 kB                                                                                                                        |
| `/product/[slug]` First Load    | 144 kB                                                             | 145 kB (+1 kB, query-key factory)                                                                                             |
| `/category`, `/search`, `/shop` | 139 kB                                                             | 140 kB (+1 kB, metadata)                                                                                                      |
| Lint                            | no tooling (33 problems on first run: 15 errors / 18 warnings)     | **0 problems**                                                                                                                |
| Format                          | no tooling                                                         | Prettier applied repo-wide, `format:check` clean                                                                              |
| TypeScript                      | `strict` only                                                      | strict + `noUncheckedIndexedAccess` + unused checks, clean                                                                    |
| Tests                           | 0                                                                  | **8 passed** (Vitest, core rules)                                                                                             |
| Client boundaries               | 34 `"use client"` files incl. presentational ui/ProductCard/stores | ui + ProductCard are Server Components; interactive leaf extracted; stores unmarked; chat/cart/PWA widgets lazy-loaded        |
| Catalog fetching                | force-dynamic + no-store everywhere                                | 60s fetch data cache for catalog reads; dynamic shell (see limitation)                                                        |
| API hardening                   | none                                                               | helmet, compression, CORS lock, rate limits, error filter, request logging, graceful shutdown, env validation, fetch timeouts |

Home JS drop comes from lazy widgets + server-component card + smaller route
chunk. Shared bundle is framework-dominated (103 kB) and unchanged — stated
plainly rather than dressed up.

## Tests run (actual outcomes)

| Check                          | Outcome                                                                                                                                                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`               | ✅ Pass (shared/api/web)                                                                                                                                                                                                                              |
| `pnpm lint` (ESLint flat)      | ✅ 0 problems                                                                                                                                                                                                                                         |
| `pnpm format:check`            | ✅ Clean after repo-wide format                                                                                                                                                                                                                       |
| `pnpm test` (Vitest)           | ✅ 8/8 — commission from catalog prices (client price ignored), multi-seller split, payment-method rules, COD earnings only after `delivered_paid`, illegal transition + restock, shop isolation, validation, demo-pay refuses COD                    |
| `pnpm build`                   | ✅ Pass, 26 routes                                                                                                                                                                                                                                    |
| Runtime smoke (API+web booted) | ✅ health, home/product/chat 200, pagination offset, invalid sort → 400 consistent shape, security headers present, seller login, COD order confirm→ship→delivered_paid, earnings credited, cross-seller status attempt → 403, chat SSE product cards |
| UI regression                  | ✅ Mobile home screenshot (`ui-preview/market-v3/home-mobile.png`) visually compared with v2: same layout/catalog/bottom nav. An ISR empty-catalog issue was caught by this screenshot and fixed before delivery (dynamic shell + data cache)         |
| `pnpm audit`                   | ❌ **Failed to complete** — registry audit endpoint ECONNRESET, retried twice. Dependency vulnerabilities unverified                                                                                                                                  |
| Knip                           | ⚠️ Ran: mostly false positives (Nest controllers, Drizzle schema). Real unused removed: `btnPrimary`, `btnGhost`, `seedNow`. `drizzle-kit` flagged unused (kept: needed for future migrations)                                                        |

## Security findings fixed / remaining

Fixed: demo-pay refused in production; security headers; rate limits on
chat/auth; provider error leak; external fetch timeouts; longer order IDs;
all inputs Zod-validated (unknown fields stripped); consistent error shape.
Remaining (flagged in `IMPROVEMENT_PLAN.md`, need approval): demo auth in
production, payment webhooks/idempotency, Postgres write paths/transactions,
dependency audit re-run.

## Behavior / API / schema impact

- API: invalid catalog sort/params now 400 (was silently ignored);
  error responses normalized to `{statusCode,message,error,path,timestamp}`
  (`message` field preserved for the web client); order/sub-order IDs longer;
  demo-pay 403 in production. No other contract changes.
- Schema: indexes added in Drizzle schema only; **no migration run**, no data touched.
- UI: no design changes; new loading/error/not-found fallbacks; catalog
  server data may be up to 60s stale.

## Files changed

New: `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`,
`.editorconfig`, `apps/api/src/config/env.ts`,
`apps/api/src/common/{http-exception.filter,logging.interceptor,rate-limit.middleware}.ts`,
`apps/api/src/__tests__/marketplace.spec.ts`,
`apps/web/src/lib/{query-keys,use-mounted}.ts`,
`apps/web/src/components/AddToCartButton.tsx`,
`apps/web/src/app/{loading,error,not-found}.tsx`, five audit docs.
Modified: root/api/web `package.json` (+lockfile), `tsconfig.base.json`,
API main/catalog/orders/seller/platform/auth/chat/health/db modules,
shared DTO schemas, web layout/Providers/api client/query-key call sites
(17 files), Zustand selector call sites, ProductCard/ui/Header/BottomNav,
README conventions section. Prettier reformatted the repo (formatting-only
diffs in most source files).

## Limitations

- No Lighthouse/real-device metrics; bundle numbers are build output only.
- `pnpm audit` unverified (network). No CI/E2E yet.
- In-memory data layer unchanged by design (approval-gated).
- Rate limiter is single-instance in-memory.

## Next steps

See `IMPROVEMENT_PLAN.md`: audit re-run + CI first; production auth gate
before any public deploy; Postgres writes + payment webhooks before real money.
