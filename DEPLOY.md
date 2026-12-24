# Deploy Souqly free (Render API + Vercel web) and install the PWA on iPhone

Goal: a public HTTPS URL you can open in Safari and **Add to Home Screen**,
so Souqly installs like an app. Cost: $0 on free tiers. You create the
accounts and click deploy; all config is already in this repo
(`render.yaml`, `apps/web/vercel.json`).

> ⚠️ **Read this first — demo mode warning**
> This build still runs on in-memory demo data with seeded demo accounts
> (password `demo1234`, printed in the repo and README — public knowledge).
> Demo auth and demo-pay are **OFF by default in production**. For your
> private iPhone test you will turn them on with `ALLOW_DEMO_AUTH=true`
> and `ALLOW_DEMO_PAY=true` on Render. Anyone who finds the URL could then
> log in as admin/seller/buyer. **Do not share the URL publicly and do not
> take real orders** until Supabase Auth + a real database + payment
> webhooks are wired (see “Where real keys go later”). Turn the flags back
> to `false` when you are done testing.

## Step 0 — Put the project on GitHub

Both Render and Vercel deploy from a Git repo (easiest path):

1. Create a free GitHub account if you don't have one, then a new
   **private** repository, e.g. `souqly`.
2. On your Mac, unzip the project, then in Terminal:

   ```bash
   cd ai-store
   git init
   git add .
   git commit -m "Souqly marketplace"
   git branch -M main
   git remote add origin https://github.com/<your-username>/souqly.git
   git push -u origin main
   ```

   (`node_modules`, `.next`, `dist`, and `.env` files are already
   git-ignored — never commit real keys.)

## Step 1 — Deploy the API on Render (free)

1. Create a free account at <https://render.com> (sign in with GitHub).
2. Dashboard → **New → Blueprint** → connect your `souqly` repo.
   Render reads `render.yaml` and proposes one free web service,
   `souqly-api`, health check `/health`.
3. It will prompt for the `sync: false` environment variables. Set:
   - `ALLOW_DEMO_AUTH` = `true` ← private test only, see warning above
   - `ALLOW_DEMO_PAY` = `true` ← private test only
   - `WEB_ORIGIN` = leave blank for now (you will fill it in Step 3)
   - Everything else (`DATABASE_URL`, `SUPABASE_*`, `OPENROUTER_API_KEY`,
     `PADDLE_API_KEY`, `STRIPE_SECRET_KEY`) = leave blank.
4. Click **Apply / Create**. First build takes a few minutes.
5. When it is live, copy the API URL, e.g.
   `https://souqly-api.onrender.com`, and open
   `https://souqly-api.onrender.com/health` in a browser.
   You should see JSON with `"status":"ok"` and
   `"auth":"demo (seeded accounts ENABLED — private test only)"`.

   No Blueprint? Manual equivalent: **New → Web Service** → repo →
   Runtime **Node**, Build Command
   `corepack enable && pnpm install --frozen-lockfile --prod=false && pnpm --filter @ai-store/shared build && pnpm --filter @ai-store/api build`,
   Start Command `node apps/api/dist/main.js`, Health Check Path
   `/health`, Plan **Free**, then add the same env vars
   (`NODE_ENV=production`, `NODE_VERSION=22`, plus the ones above).
   Render injects `PORT` automatically; the API already reads it.

## Step 2 — Deploy the web app on Vercel (free)

1. Create a free account at <https://vercel.com> (sign in with GitHub).
2. **Add New → Project** → import your `souqly` repo.
3. Set **Root Directory** to `apps/web` (click Edit next to Root
   Directory). Framework preset should detect **Next.js**. The
   install/build commands come from `apps/web/vercel.json` (they build
   `@ai-store/shared` first) — do not override them.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_URL` = your Render API URL from Step 1,
     e.g. `https://souqly-api.onrender.com` (no trailing slash).
     This is baked in at build time — changing it later needs a redeploy.
   - Optional later: `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`,
     `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (leave unset for now).
5. Click **Deploy**. When done, copy the web URL, e.g.
   `https://souqly.vercel.app`.

## Step 3 — Lock CORS to your Vercel origin

The API only accepts browser calls from `WEB_ORIGIN`. Until you set it,
the deployed site will load but API calls (products, chat, login) fail.

1. Render Dashboard → `souqly-api` → **Environment**.
2. Set `WEB_ORIGIN` = your exact Vercel URL, e.g.
   `https://souqly.vercel.app` (https, no trailing slash, no path).
3. Save — Render redeploys automatically. Wait for it to go live, then
   reload the Vercel site: products should appear.

Note: every Vercel preview URL is a different origin and will be blocked
by CORS. Use the production URL for testing, or update `WEB_ORIGIN` to
the preview origin you are testing.

## Step 4 — Install on your iPhone

1. On the iPhone, open the Vercel URL in **Safari** (must be Safari —
   Chrome on iOS cannot install PWAs).
2. Wait for products to load (first API call after idle can take
   30–60 seconds — see free-tier limits below).
3. Tap **Share** → **Add to Home Screen** → **Add**.
4. Launch **Souqly** from the home screen: full-screen, bottom nav,
   standalone app feel.
5. Test: log in with a demo account (one-tap buttons on the login page,
   or `buyer@demo.souqly.app` / `demo1234`), ask the AI chat for a gift,
   add a physical product to cart, check out with **Cash on Delivery**,
   then log in as `seller@demo.souqly.app` and move the order
   confirm → ship → delivered.

## Free-tier limits — honest list

- **Render free web service sleeps after ~15 minutes of inactivity.**
  The next request wakes it and can take **30–60 seconds**. The site
  shell (Vercel) loads instantly; products/chat/login wait for the API.
  This is the #1 “is it broken?” moment — give it a minute.
- **In-memory demo data resets** whenever the API restarts or wakes from
  sleep: new signups, orders, and product edits disappear, back to the
  seed (4 shops, 233 products). Fine for testing, not for real selling.
- **Vercel Hobby** is free for personal projects with generous bandwidth;
  commercial use technically requires a Pro plan once you sell for real.
- Render free also has monthly instance-hour and bandwidth caps; a
  private test will not hit them.
- Push notifications on iOS PWAs need iOS 16.4+ and the app installed to
  the home screen; not wired up yet either way.

## Where real keys go later

| Key                                  | Where      | What it turns on                                                                                                    |
| ------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                       | Render env | Supabase PostgreSQL instead of in-memory seed                                                                       |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`  | Render env | Supabase Auth (then set `ALLOW_DEMO_AUTH=false`)                                                                    |
| `OPENROUTER_API_KEY`                 | Render env | Real AI agent instead of mock (free models: 50 req/day, 1,000/day after one-time $10 credits)                       |
| `PADDLE_API_KEY`                     | Render env | Paddle checkout for digital products (approval required; digital only)                                              |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`    | Vercel env | Paddle checkout overlay in the browser                                                                              |
| `STRIPE_SECRET_KEY`                  | Render env | Stripe checkout — only with a Stripe-supported-country account/entity (not available to Palestine-based businesses) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Vercel env | Stripe in the browser                                                                                               |

After adding any `NEXT_PUBLIC_*` var on Vercel, redeploy the web app
(it is inlined at build time). After adding API vars on Render, it
redeploys automatically. Before any public launch: set
`ALLOW_DEMO_AUTH=false` and `ALLOW_DEMO_PAY=false`, wire Supabase Auth +
Postgres writes + Paddle/Stripe webhooks (see `IMPROVEMENT_PLAN.md`).
