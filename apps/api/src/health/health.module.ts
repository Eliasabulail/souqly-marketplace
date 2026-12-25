import { Controller, Get, Module } from "@nestjs/common";
import { Public } from "../auth/auth.module";
import { isDemoMode } from "../db/db";
import { env, features } from "../config/env";

@Controller("health")
export class HealthController {
  @Public()
  @Get()
  health() {
    return {
      status: "ok",
      marketplace: "Souqly AI marketplace (buyers + sellers + commission)",
      database: isDemoMode()
        ? "demo (in-memory seed: 4 shops, 209 products)"
        : "DATABASE_URL set, but runtime data is still in-memory in this phase (schema + seed only)",
      ai: env.OPENROUTER_API_KEY ? "openrouter" : "demo (mock agent, no key)",
      payments: {
        paddle: env.PADDLE_API_KEY ? "configured (digital only)" : "not configured (digital only)",
        stripe: env.STRIPE_SECRET_KEY ? "configured" : "not configured (needs supported-country account)",
        cod: "enabled (physical products)",
      },
      auth: features.supabaseAuth
        ? "supabase"
        : features.demoAuth
          ? "demo (seeded accounts ENABLED — private test only)"
          : "demo auth disabled (configure Supabase or ALLOW_DEMO_AUTH=true for private test)",
      demoPay: features.demoPay ? "enabled (private test only)" : "disabled",
      time: new Date().toISOString(),
    };
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
