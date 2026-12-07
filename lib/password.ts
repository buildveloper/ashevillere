/**
 * Admin password hashing, validation, and lockout — pure, unit-tested.
 *
 * A single operator credential guards the admin dashboard, which exposes every
 * lead's contact details and every export. That justifies a deliberately
 * strict policy: 12 characters minimum, a real KDF, and a durable lockout that
 * survives a serverless instance being recycled.
 *
 * bcryptjs (pure JS) rather than bcrypt (native addon): identical hash format,
 * no compile step, and no breakage when the Vercel Node version changes.
 *
 * Password input is never logged anywhere in this module or its callers.
 */

import bcrypt from "bcryptjs";

/** Cost 12 ≈ 250ms on serverless hardware. Fine for a single admin login. */
export const BCRYPT_COST = 12;

export const MIN_PASSWORD_LENGTH = 12;

/**
 * bcrypt silently truncates input past 72 *bytes*. Two different passwords that
 * share the first 72 bytes would verify identically, so reject long input
 * rather than accept a credential nobody intended.
 */
export const MAX_PASSWORD_BYTES = 72;

/** Lock after this many consecutive failures. */
export const MAX_FAILED_ATTEMPTS = 5;

/** Lockout duration. Long enough to make guessing hopeless, short enough to
 *  recover from without an operator script. */
export const LOCKOUT_MS = 15 * 60 * 1000;

/**
 * A fixed hash used when no account exists, so the comparison cost is the same
 * whether the email is known or not. Generated once at module load from a
 * random string — it never matches any user password.
 */
const DUMMY_HASH = bcrypt.hashSync(
  "ashevillere-timing-equalizer-not-a-real-password",
  BCRYPT_COST
);

export type PasswordValidation = { ok: true } | { ok: false; error: string };

/** Validate a candidate password. Length rules only — no arbitrary character
 *  classes, because a long passphrase beats a short "complex" string. */
export function validatePassword(password: string): PasswordValidation {
  if (typeof password !== "string" || password.length === 0) {
    return { ok: false, error: "Enter a password." };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      error: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }
  // Count bytes, not characters: bcrypt's limit is on the UTF-8 encoding.
  const bytes = Buffer.byteLength(password, "utf8");
  if (bytes > MAX_PASSWORD_BYTES) {
    return {
      ok: false,
      error: `That password is too long (${bytes} bytes, limit ${MAX_PASSWORD_BYTES}).`,
    };
  }
  return { ok: true };
}

/** Hash a validated password. Throws if the password fails validation. */
export async function hashPassword(password: string): Promise<string> {
  const v = validatePassword(password);
  if (!v.ok) throw new Error(v.error);
  return bcrypt.hash(password, BCRYPT_COST);
}

/**
 * Verify a password against a stored hash.
 *
 * When `hash` is null the comparison still runs against the dummy, so an
 * unknown account takes the same time as a known one. Returns false for a
 * missing or malformed hash rather than throwing — a corrupt row must not
 * produce a 500 that reveals the account exists.
 */
export async function verifyPassword(
  password: string,
  hash: string | null | undefined
): Promise<boolean> {
  const candidate = hash && hash.startsWith("$2") ? hash : DUMMY_HASH;
  try {
    const ok = await bcrypt.compare(password, candidate);
    return Boolean(hash && hash.startsWith("$2") && ok);
  } catch {
    return false;
  }
}

/** Whether an account is currently locked out. */
export function isLocked(
  lockedUntil: Date | null | undefined,
  now: Date = new Date()
): boolean {
  if (!lockedUntil) return false;
  return lockedUntil.getTime() > now.getTime();
}

/**
 * Advance the lockout state after a failed attempt.
 *
 * `failedAttempts` passed in is the count *before* this failure. The returned
 * count is the new total, and `lockedUntil` is set when it reaches the limit.
 */
export function nextLockState(
  failedAttempts: number,
  now: Date = new Date()
): { failedAttempts: number; lockedUntil: Date | null } {
  const total = Math.max(0, failedAttempts) + 1;
  if (total >= MAX_FAILED_ATTEMPTS) {
    return { failedAttempts: total, lockedUntil: new Date(now.getTime() + LOCKOUT_MS) };
  }
  return { failedAttempts: total, lockedUntil: null };
}

/**
 * Decide whether a credentials sign-in should succeed.
 *
 * Extracted from the Auth.js provider so the authorization rule is testable
 * without a database or the framework. Pure: the caller does the I/O.
 *
 * Note the ordering — the password is checked before the allowlist, and the
 * allowlist result is combined with it, so a valid password for a non-admin
 * email and an invalid password for an admin email are indistinguishable.
 */
export function shouldAuthorize(input: {
  passwordOk: boolean;
  hasPassword: boolean;
  isAdmin: boolean;
  locked: boolean;
}): boolean {
  if (input.locked) return false;
  if (!input.hasPassword) return false;
  if (!input.isAdmin) return false;
  return input.passwordOk;
}
