# Codebase Overview — Souqly AI Marketplace

Audit date: 2026-12-23. Inspected before changes; stack discovered from the repo, not assumed.

## Stack (as found)

| Area           | Reality in repo                                                                                                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo       | pnpm 9.15 workspace (`apps/web`, `apps/api`, `packages/shared`), Node ≥20                                                                                                                                                                     |
| Frontend       | Next.js 15.5 (App Router, PWA), React 19, Tailwind 3.4, Zustand 5, TanStack Query 5                                                                                                                                                           |
| Backend        | NestJS 10 (Express platform), feature modules, global AuthGuard (deny-by-default, `@Public()` opt-out)                                                                                                                                        |
| Shared         | `packages/shared`: Zod schemas + types + price helpers — single contract source                                                                                                                                                               |
| Database       | Drizzle ORM 0.36 schema for Supabase PostgreSQL + pgvector; **runtime write paths use an in-memory demo data layer** (`DataService`, seeded: 4 shops / 209 products) when `DATABASE_URL` is unset                                              |
| Auth           | Supabase Auth when `SUPABASE_URL`+`SUPABASE_ANON_KEY` set; otherwise demo auth with seeded accounts (plaintext demo passwords, local only)                                                                                                    |
| Payments       | Paddle (digital only, env-gated), Stripe (env-gated; not available to Palestine-based businesses), Cash on Delivery (physical, full status flow). Platform collects, 10% default commission, manual seller payouts. **No webhooks wired yet** |
| AI             | OpenRouter tool-calling agent (free model + fallback) when key set; mock keyword agent in demo mode. SSE streaming                                                                                                                            |
| Deployment     | Not deployed. Local: web :3000, API :3001. No CI config in repo                                                                                                                                                                               |
| Tests (before) | None. No lint/format tooling                                                                                                                                                                                                                  |

## Architecture

- **Web** (`apps/web/src`): App Router pages (buyer storefront, seller center, platform admin, account), components, Zustand stores (cart/auth, persisted), `lib/api.ts` typed client.
- **API** (`apps/api/src`): modules — catalog, chat (agent), cart, orders/payments, account, seller, platform, auth, health, data. Controllers are mostly thin; orders/seller/platform combine controller+service in one module file (maintainability finding, see audit).
- **Tenant model:** tenant = seller shop. Seller endpoints require seller role + shop ownership checks; cross-shop access returns 403 (verified by tests + smoke).
- **Money:** integer cents everywhere; totals/commission computed server-side from catalog prices; client-sent prices are stripped by Zod and ignored (tested).
- **Time:** ISO strings (UTC); DB timestamps `withTimezone`.

## Quality commands

`pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`
(lint/format/test added in this pass — see baseline/final reports for results).

## Unknowns / risks

1. Production persistence is not wired: in-memory data resets on restart; Drizzle schema exists but write paths don't use Postgres yet.
2. No payment webhooks (Paddle/Stripe) — payment status cannot be driven by providers yet; demo-pay simulation exists (now refused in production).
3. Demo auth must never reach production (seeded accounts, plaintext passwords).
4. `pnpm audit` could not complete (registry audit endpoint ECONNRESET, retried) — dependency vulnerabilities **unverified**.
5. No CI, no E2E tests, no real-device testing.
6. Product images are gradient+emoji placeholders; no uploads.

## Audit priorities (applied in this pass)

P0/P1 security hardening → measured frontend performance → type/lint/format
conventions → focused core-rule tests → documentation. Major refactors,
schema migrations, and billing/auth behavior changes are listed in
`IMPROVEMENT_PLAN.md` for owner approval, not done silently.
