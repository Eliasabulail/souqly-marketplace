import { z } from "zod";

/**
 * Environment configuration — the ONLY place process.env is read in the API.
 * Validated once at startup; bad config crashes early with a clear message
 * instead of failing mysteriously on first request. Every integration is
 * optional: unset = demo mode (zero keys still runs locally).
 *
 * Production safety gate: demo auth (seeded accounts, password demo1234)
 * and demo-pay (simulated payment) default OFF when NODE_ENV=production
 * and ON in development/test. Set ALLOW_DEMO_AUTH=true /
 * ALLOW_DEMO_PAY=true explicitly to enable them on a deploy — only for a
 * private test deploy, never a public store (see DEPLOY.md).
 */
const boolFlag = z
  .enum(["true", "false"])
  .transform((v) => v === "true")
  .optional();

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  // Render (and most PaaS hosts) inject PORT; API_PORT is the local-dev name.
  // PORT wins when both are set.
  PORT: z.coerce.number().int().min(1).max(65535).optional(),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),

  ALLOW_DEMO_AUTH: boolFlag,
  ALLOW_DEMO_PAY: boolFlag,

  DATABASE_URL: z.string().min(1).optional(),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().min(1).optional(),

  OPENROUTER_API_KEY: z.string().min(1).optional(),
  OPENROUTER_MODEL: z.string().min(1).default("openrouter/free"),
  OPENROUTER_FALLBACK_MODEL: z.string().min(1).default("google/gemini-2.0-flash-001"),

  PADDLE_API_KEY: z.string().min(1).optional(),
  PADDLE_ENV: z.enum(["sandbox", "live"]).default("sandbox"),
  STRIPE_SECRET_KEY: z.string().min(1).optional(),
});

// Local dev: load apps/api/.env (or ./.env) when present so the
// documented copy-.env.example flow works. Host env always wins because
// loadEnvFile does not overwrite variables that are already set.
try {
  process.loadEnvFile();
} catch {
  /* no .env file — host/shell env only */
}

// Host dashboards often leave optional vars present-but-empty; treat ""
// as unset instead of failing validation on a blank paste.
const rawEnv = Object.fromEntries(
  Object.entries(process.env).filter(([, v]) => v !== undefined && v.trim() !== ""),
);

const parsed = EnvSchema.safeParse(rawEnv);
if (!parsed.success) {
  // Fail fast: a misconfigured deploy should not boot.
  throw new Error(
    `Invalid environment configuration:\n${JSON.stringify(parsed.error.flatten().fieldErrors, null, 2)}`,
  );
}

export const env = parsed.data;
export type Env = z.infer<typeof EnvSchema>;

/** Port to listen on: host-injected PORT first, then API_PORT. */
export const listenPort = env.PORT ?? env.API_PORT;

const isProduction = env.NODE_ENV === "production";

/** Feature flags derived from config — use these, not raw env checks. */
export const features = {
  database: Boolean(env.DATABASE_URL),
  supabaseAuth: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY),
  openRouter: Boolean(env.OPENROUTER_API_KEY),
  paddle: Boolean(env.PADDLE_API_KEY),
  stripe: Boolean(env.STRIPE_SECRET_KEY),
  // Demo conveniences: on for local dev, OFF in production unless the
  // operator explicitly opts in for a private test deploy.
  demoAuth: env.ALLOW_DEMO_AUTH ?? !isProduction,
  demoPay: env.ALLOW_DEMO_PAY ?? !isProduction,
} as const;
