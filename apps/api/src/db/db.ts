import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { env } from "../config/env";

let db: NodePgDatabase<typeof schema> | null = null;

/** Returns the Drizzle client, or null when DATABASE_URL is unset (demo mode). */
export function getDb(): NodePgDatabase<typeof schema> | null {
  const url = env.DATABASE_URL;
  if (!url) return null;
  if (!db) {
    const pool = new Pool({ connectionString: url });
    db = drizzle(pool, { schema });
  }
  return db;
}

export function isDemoMode(): boolean {
  return !env.DATABASE_URL;
}
