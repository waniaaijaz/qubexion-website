import "server-only";
import { db } from "./db";

export type Limit = { ok: boolean; remaining: number; resetAt: Date };

// Fixed-window rate limit. Uses Upstash Redis when it is configured (best for serverless),
// otherwise a small table in Postgres.
export async function rateLimit(key: string, max: number, windowSec: number): Promise<Limit> {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", `rl:${key}`], ["EXPIRE", `rl:${key}`, String(windowSec), "NX"], ["TTL", `rl:${key}`]]),
      cache: "no-store",
    });
    const out = (await res.json()) as { result: number }[];
    const count = Number(out[0]?.result ?? 0), ttl = Number(out[2]?.result ?? windowSec);
    return { ok: count <= max, remaining: Math.max(0, max - count), resetAt: new Date(Date.now() + ttl * 1000) };
  }
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSec * 1000);
  const rows = await db().$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO rate_limit (key, count, "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limit."resetAt" < ${now} THEN 1 ELSE rate_limit.count + 1 END,
      "resetAt" = CASE WHEN rate_limit."resetAt" < ${now} THEN ${resetAt} ELSE rate_limit."resetAt" END
    RETURNING count, "resetAt"`;
  const r = rows[0];
  return { ok: r.count <= max, remaining: Math.max(0, max - r.count), resetAt: r.resetAt };
}
