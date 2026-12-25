export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/$/, "");

export class HttpError extends Error {
  status: number;
  path: string;

  constructor(message: string, status: number, path: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.path = path;
  }
}

/**
 * Fetch helper. Catalog GETs pass `revalidate` so Next.js can cache/ISR
 * them on the server; everything user-specific stays no-store. On the
 * client, TanStack Query owns caching (see Providers defaults).
 * Endpoint paths belong in adapters; this module only owns transport,
 * the base URL, the auth header, and error normalization.
 */
async function req<T>(
  path: string,
  init: RequestInit & { revalidate?: number } = {},
  token?: string | null,
): Promise<T> {
  const { revalidate, ...rest } = init;
  const isServer = typeof window === "undefined";
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    ...(isServer && revalidate != null ? { next: { revalidate } } : { cache: "no-store" as const }),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    let msg = `API ${res.status} on ${path}`;
    try {
      const body = await res.json();
      msg = body.message ?? msg;
      if (Array.isArray(msg)) msg = msg.join(", ");
    } catch {
      /* keep */
    }
    throw new HttpError(typeof msg === "string" ? msg : JSON.stringify(msg), res.status, path);
  }
  return res.json() as Promise<T>;
}

export const httpGet = <T>(path: string, token?: string | null) => req<T>(path, {}, token);
/** Cached catalog read (ISR on server, 60s window). */
export const httpGetCached = <T>(path: string) => req<T>(path, { revalidate: 60 });
export const httpPost = <T>(path: string, body: unknown, token?: string | null) =>
  req<T>(path, { method: "POST", body: JSON.stringify(body) }, token);
export const httpPatch = <T>(path: string, body: unknown, token?: string | null) =>
  req<T>(path, { method: "PATCH", body: JSON.stringify(body) }, token);
export const httpDelete = <T>(path: string, token?: string | null) =>
  req<T>(path, { method: "DELETE" }, token);

/** Raw streaming POST (server-sent events); the caller reads res.body. */
export async function httpPostStream(path: string, body: unknown): Promise<Response> {
  return fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
