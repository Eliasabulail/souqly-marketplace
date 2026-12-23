# Improvement Plan — ordered, with approval gates

Done in this pass (safe, low-risk): see `CODE_QUALITY_FINAL_REPORT.md`.
Below is what remains, in recommended order. Items marked 🔒 need Elias's
approval before implementation (behavior/billing/auth/schema risk).

## Next (no approval needed, small)

1. **Re-run `pnpm audit`** when the registry audit endpoint is reachable;
   triage findings, patch within semver. (SEC-8)
2. **CI pipeline** (GitHub Actions or equivalent): lint, format:check,
   typecheck, test, build on every push. Depends on: repo host choice.
3. **E2E smoke in CI** (Playwright): home → product → cart → COD checkout,
   seller login. Reuses existing screenshot setup.
4. **Accessibility pass**: focus states, aria labels on icon buttons,
   contrast check on orange/white, keyboard path through checkout.
5. **Image uploads + `next/image`** for product photos (convention already
   documented in `ProductCard`); Supabase Storage → R2 later per SPEC.

## 🔒 Approval required

6. 🔒 **Production auth gate** (SEC-6): refuse demo auth when
   `NODE_ENV=production` and Supabase is unconfigured; hash demo passwords
   or remove seeded accounts from production builds. Auth behavior change.
7. 🔒 **Postgres write paths** (DB-2): move `DataService` writes to Drizzle/
   Supabase with transactions for order creation (stock + sub-orders +
   commission atomically), RLS policies per shop. Schema/migration + data risk.
8. 🔒 **Payment webhooks** (SEC-7): Paddle + Stripe webhook endpoints with
   signature verification, idempotency keys, status driven only by verified
   events; retire demo-pay outside local dev. Billing behavior change.
9. 🔒 **Module split refactor** (API-5): orders/seller/platform into
   controller/service files. No behavior change intended, but large diff —
   do as its own reviewable change.
10. 🔒 **Semantic search**: pgvector embeddings pipeline (OpenRouter
    embeddings) replacing keyword scoring; cost/quality tradeoff to approve.
11. 🔒 **Konva personalization editor** + generated-file delivery pipeline
    (storage, signed URLs) — product feature, not code quality.

## Risks / dependencies

- Items 7–8 are prerequisites for real money; order matters: auth gate (6)
  before any public deploy, webhooks (8) before enabling live payments.
- Rate limiter is in-memory/single-instance; move to Redis (Upstash) when
  the API scales beyond one instance.
- Catalog data cache is 60s: seller price edits can take up to a minute to
  appear on server-rendered pages (client queries refetch sooner).
