/**
 * Pure key-hashing for the auth rate limiter.
 *
 * Split from lib/auth-rate-limit.ts so it can be unit-tested without importing
 * the database client (which opens a connection at module load).
 */

import { createHash } from "node:crypto";

/**
 * Hash the limit key so the table never stores a raw IP address. Salted with a
 * secret the project already requires, so the values are not reversible
 * against the IPv4 space.
 */
export function hashRateKey(key: string): string {
  const salt = process.env.IP_HASH_SALT?.trim() ?? "ashevillere-rate";
  return createHash("sha256")
    .update(`${salt}:${key}`)
    .digest("hex")
    .slice(0, 32);
}
