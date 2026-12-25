import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import compression from "compression";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "./common/http-exception.filter";
import { LoggingInterceptor } from "./common/logging.interceptor";
import { rateLimit } from "./common/rate-limit.middleware";
import { env, features, listenPort } from "./config/env";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // One proxy hop (Render/Vercel-style PaaS) so rate limiting sees the
  // real client IP instead of bucketing every visitor together.
  app.getHttpAdapter().getInstance().set("trust proxy", 1);
  // Security headers + gzip. CORS locked to the web origin only.
  app.use(helmet());
  app.use(compression());
  app.enableCors({ origin: env.WEB_ORIGIN, credentials: true });

  // Abuse-prone endpoints: AI chat (quota) and auth (credential stuffing).
  app.use("/chat", rateLimit({ windowMs: 60_000, max: 30 }));
  app.use("/auth", rateLimit({ windowMs: 60_000, max: 20 }));
  app.use("/seller/ai", rateLimit({ windowMs: 60_000, max: 30 }));
  app.use("/payments", rateLimit({ windowMs: 60_000, max: 60 }));
  app.use("/orders", rateLimit({ windowMs: 60_000, max: 120 }));

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.enableShutdownHooks();

  // Bind 0.0.0.0 so PaaS hosts (Render) can route external traffic in;
  // listenPort honors the host-injected PORT.
  await app.listen(listenPort, "0.0.0.0");
  const logger = new Logger("Bootstrap");
  logger.log(`Souqly marketplace API listening on port ${listenPort} (NODE_ENV=${env.NODE_ENV})`);
  logger.log(`CORS origin locked to: ${env.WEB_ORIGIN}`);
  logger.log(
    features.database
      ? "Database: Supabase PostgreSQL (DATABASE_URL set)"
      : "Database: DEMO MODE — in-memory marketplace seed (4 shops, 209 products; set DATABASE_URL for Supabase)",
  );
  logger.log(
    features.openRouter
      ? "AI agent: OpenRouter"
      : "AI agent: DEMO MODE — mock keyword agent (set OPENROUTER_API_KEY for real AI)",
  );
  logger.log(
    `Payments: Paddle ${features.paddle ? "configured" : "not configured"} (digital only) · ` +
      `Stripe ${features.stripe ? "configured" : "not configured"} · COD enabled (physical)`,
  );
  // Production safety gate visibility: demo auth/pay must never be
  // silently active on a public deploy.
  if (features.demoAuth)
    logger.warn(
      "Auth: DEMO AUTH ENABLED — seeded accounts (password demo1234) can log in. " +
        "Only acceptable for local dev or a private test deploy; set ALLOW_DEMO_AUTH=false for a public store.",
    );
  else
    logger.log(
      features.supabaseAuth
        ? "Auth: Supabase (demo auth disabled)"
        : "Auth: demo auth DISABLED and Supabase not configured — login/signup will be refused. " +
            "Set ALLOW_DEMO_AUTH=true for a private test deploy, or configure Supabase.",
    );
  if (features.demoPay)
    logger.warn(
      "Demo-pay ENABLED — orders can be marked paid without a real payment. " +
        "Only acceptable for local dev or a private test deploy; set ALLOW_DEMO_PAY=false for a public store.",
    );
  else logger.log("Demo-pay disabled (real provider webhooks must drive payment status).");
}

void bootstrap();
