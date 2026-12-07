/**
 * Durable rate limiting for auth endpoints.
 *
 * Two earlier attempts at this failed and both are worth knowing about:
 *
 *   1. An in-memory Map in proxy.ts. The module is re-instantiated per request
 *      in dev and per instance on serverless, so the counter always read zero.
 *   2. A database-backed limiter that also lived in proxy.ts. The proxy runs
 *      on the edge runtime, which cannot load @libsql/client — the import
 *      failed and the fail-open catch let everything through.
 *
 * This module is therefore Node-runtime only and is called from the auth route
 * handler, not the proxy.
 *
 * `created_at` is stored by Drizzle's timestamp mode as SECONDS, so all
 * comparisons here go through Date objects and let Drizzle handle the unit
 * conversion. Passing raw seconds by hand is how this got misread earlier.
 */

import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { authRateLimits } from "@/db/schema";
import { hashRateKey } from "./rate-limit-key";

export { hashRateKey };

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

/**
 * Delete rows older than `cutoff`. Never awaited by the request path, never
 * throws.
 *
 * Uses Drizzle's `lt()` rather than a raw `sql` template on purpose: the column
 * is declared `integer({ mode: "timestamp" })`, which stores SECONDS, and only
 * the query builder applies that conversion. A raw comparison serialises the
 * Date as milliseconds, so `created_at < cutoff` was true for every row —
 * including the one just inserted — and the table was emptied on each request.
 */
async function pruneOlderThan(cutoff: Date): Promise<void> {
  try {
    await db.delete(authRateLimits).where(lt(authRateLimits.createdAt, cutoff));
  } catch {
    // Pruning is best-effort.
  }
}

/**
 * Record one hit for `key` and report whether it is allowed.
 *
 * Fails open: if the database is unreachable the request proceeds. A limiter
 * that takes sign-in down with it is worse than a few extra attempts, and the
 * per-account lockout in lib/password.ts still holds regardless.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: Date = new Date()
): Promise<RateLimitDecision> {
  const hashed = hashRateKey(key);
  const windowStart = new Date(now.getTime() - windowMs);

  try {
    const rows = await db
      .select({ count: sql<number>`count(*)` })
      .from(authRateLimits)
      .where(
        and(
          eq(authRateLimits.key, hashed),
          gte(authRateLimits.createdAt, windowStart)
        )
      );

    const hits = Number(rows[0]?.count ?? 0);

    if (hits >= limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil(windowMs / 1000),
        remaining: 0,
      };
    }

    await db.insert(authRateLimits).values({ key: hashed, createdAt: now });

    // Opportunistic prune so the table cannot grow without bound. Deliberately
    // done AFTER the insert and with a wide cutoff, and failures are ignored:
    // an earlier version compared a Date against a column Drizzle stores as
    // seconds, matched the row it had just written, and deleted it — so the
    // count never accumulated. Pruning must never affect this attempt.
    void pruneOlderThan(new Date(now.getTime() - windowMs * 10)).catch(() => {});

    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, limit - hits - 1),
    };
  } catch (err) {
    console.error("[rate-limit] check failed, allowing request:", err);
    return { allowed: true, retryAfterSeconds: 0, remaining: limit };
  }
}
