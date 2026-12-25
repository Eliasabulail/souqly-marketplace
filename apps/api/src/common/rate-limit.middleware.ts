import type { NextFunction, Request, Response } from "express";

/**
 * Minimal in-memory fixed-window rate limiter for abuse-prone endpoints
 * (AI chat burns quota, auth invites credential stuffing). Per-IP.
 * Single-instance only — move to Redis when the API scales horizontally.
 */
export function rateLimit(options: { windowMs: number; max: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    // Opportunistic sweep so expired per-IP entries cannot grow unbounded.
    if (hits.size > 10_000) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    }
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    entry.count += 1;
    if (entry.count > options.max) {
      res.status(429).json({
        statusCode: 429,
        message: "Too many requests. Please slow down and try again shortly.",
        error: "Too Many Requests",
        path: req.url.split("?")[0],
        timestamp: new Date().toISOString(),
      });
      return;
    }
    next();
  };
}
