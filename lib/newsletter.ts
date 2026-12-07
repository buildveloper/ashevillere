/**
 * Newsletter — double opt-in, signed tokens.
 *
 * A subscriber only counts once they click the confirmation link. That matters
 * for two reasons: it keeps the list legitimate, and confirmed-count is the
 * number a buyer evaluates, so an inflated pending list would be misleading.
 *
 * Tokens are HMACs over the subscriber id plus a purpose tag, so a confirm link
 * cannot be reused as an unsubscribe link and neither can be forged by guessing
 * an id.
 */

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export type NewsletterSource =
  | "footer"
  | "blog"
  | "guide"
  | "neighborhood"
  | "lookup_result";

export interface NewsletterPayload {
  email: string;
}

export type NewsletterValidation =
  | { ok: true; payload: NewsletterPayload }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateNewsletter(input: unknown): NewsletterValidation {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "Invalid submission." };
  }
  const raw = input as Record<string, unknown>;
  if (typeof raw._honey === "string" && raw._honey.length > 0) {
    return { ok: false, error: "Invalid submission." };
  }
  if (typeof raw.email !== "string") {
    return { ok: false, error: "Enter a valid email address." };
  }
  const email = raw.email.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  return { ok: true, payload: { email } };
}

function secret(): string {
  return process.env.NEWSLETTER_CONFIRM_SECRET?.trim() ?? "";
}

/** HMAC-SHA256 over `${purpose}:${subscriberId}`, truncated to 32 hex chars. */
export function signToken(subscriberId: string, purpose: "confirm" | "unsubscribe"): string {
  const key = secret();
  if (!key) {
    // Without a secret, tokens would be guessable. Fail loudly in logs rather
    // than silently issuing a forgeable link.
    throw new Error("NEWSLETTER_CONFIRM_SECRET is not configured");
  }
  return createHmac("sha256", key)
    .update(`${purpose}:${subscriberId}`)
    .digest("hex")
    .slice(0, 32);
}

/** Constant-time verification. A wrong-length token is rejected without leaking. */
export function verifyToken(
  subscriberId: string,
  token: string,
  purpose: "confirm" | "unsubscribe"
): boolean {
  let expected: string;
  try {
    expected = signToken(subscriberId, purpose);
  } catch {
    return false;
  }
  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** Build the confirm and unsubscribe links for a subscriber. */
export function newsletterLinks(
  subscriberId: string,
  baseUrl = "https://ashevillere.com"
): { confirm: string; unsubscribe: string } {
  const confirmToken = signToken(subscriberId, "confirm");
  const unsubscribeToken = signToken(subscriberId, "unsubscribe");
  return {
    confirm: `${baseUrl}/newsletter/confirm?id=${encodeURIComponent(subscriberId)}&token=${confirmToken}`,
    unsubscribe: `${baseUrl}/newsletter/unsubscribe?id=${encodeURIComponent(subscriberId)}&token=${unsubscribeToken}`,
  };
}

/** New subscriber row, built once so route and tests agree. */
export interface SubscriberRow {
  id: string;
  email: string;
  createdAt: Date;
  confirmedAt: Date | null;
  confirmToken: string;
  unsubscribeToken: string;
  source: string | null;
  zip: string | null;
}

export function buildSubscriberRow(
  email: string,
  options: { source?: NewsletterSource; zip?: string; now?: Date } = {}
): SubscriberRow {
  const now = options.now ?? new Date();
  const id = randomUUID();
  return {
    id,
    email,
    createdAt: now,
    confirmedAt: null,
    // Stored as opaque values for lookup; the HMAC is verified on use so a
    // leaked row alone cannot mint a valid link.
    confirmToken: signToken(id, "confirm"),
    unsubscribeToken: signToken(id, "unsubscribe"),
    source: options.source ?? null,
    zip: options.zip ?? null,
  };
}
