import { describe, expect, it } from "vitest";
import {
  BCRYPT_COST,
  LOCKOUT_MS,
  MAX_FAILED_ATTEMPTS,
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
  hashPassword,
  isLocked,
  nextLockState,
  shouldAuthorize,
  validatePassword,
  verifyPassword,
} from "./password";

const GOOD = "correct horse battery staple";

/**
 * bcrypt at cost 12 takes ~250ms per operation, and several tests here hash or
 * verify more than once. Under Vitest's parallel load that exceeds the 5s
 * default, so these get an explicit ceiling. Lowering BCRYPT_COST to make the
 * tests faster would weaken the actual credential.
 */
const BCRYPT_TIMEOUT = 30_000;

describe("validatePassword", () => {
  it("rejects an empty password", () => {
    expect(validatePassword("").ok).toBe(false);
  });

  it("rejects anything shorter than the minimum", () => {
    const short = "a".repeat(MIN_PASSWORD_LENGTH - 1);
    const out = validatePassword(short);
    expect(out.ok).toBe(false);
    if (!out.ok) expect(out.error).toContain(String(MIN_PASSWORD_LENGTH));
  });

  it("accepts exactly the minimum length", () => {
    expect(validatePassword("a".repeat(MIN_PASSWORD_LENGTH)).ok).toBe(true);
  });

  it("accepts a long passphrase with spaces", () => {
    expect(validatePassword(GOOD).ok).toBe(true);
  });

  it("accepts a password of exactly 72 bytes", () => {
    expect(validatePassword("a".repeat(MAX_PASSWORD_BYTES)).ok).toBe(true);
  });

  it("rejects a password over 72 bytes instead of silently truncating", () => {
    // Two passwords sharing the first 72 bytes would otherwise verify
    // identically, so the limit is enforced rather than left to bcrypt.
    const out = validatePassword("a".repeat(MAX_PASSWORD_BYTES + 1));
    expect(out.ok).toBe(false);
  });

  it("counts bytes, not characters, for multibyte input", () => {
    // 🌲 is 4 UTF-8 bytes but 2 JS string units (a surrogate pair). 20 of them
    // is 80 bytes — over the limit — while `.length` reports only 40, so a
    // character-based check would wrongly accept it.
    const emoji = "🌲".repeat(20);
    expect(emoji.length).toBe(40);
    expect(Buffer.byteLength(emoji, "utf8")).toBe(80);
    expect(validatePassword(emoji).ok).toBe(false);
  });
});

describe("hashPassword", () => {
  it("produces a bcrypt hash that is not the plaintext", async () => {
    const hash = await hashPassword(GOOD);
    expect(hash.startsWith("$2")).toBe(true);
    expect(hash).not.toContain(GOOD);
    expect(hash.length).toBeGreaterThan(50);
  }, BCRYPT_TIMEOUT);

  it("uses the configured cost factor", async () => {
    const hash = await hashPassword(GOOD);
    // Format: $2b$<cost>$...
    expect(hash.split("$")[2]).toBe(String(BCRYPT_COST).padStart(2, "0"));
  }, BCRYPT_TIMEOUT);

  it("salts: the same password hashes differently each time", async () => {
    const a = await hashPassword(GOOD);
    const b = await hashPassword(GOOD);
    expect(a).not.toBe(b);
  }, BCRYPT_TIMEOUT);

  it("refuses to hash a password that fails validation", async () => {
    await expect(hashPassword("short")).rejects.toThrow();
  }, BCRYPT_TIMEOUT);
});

describe("verifyPassword", () => {
  it("accepts the correct password", async () => {
    const hash = await hashPassword(GOOD);
    expect(await verifyPassword(GOOD, hash)).toBe(true);
  }, BCRYPT_TIMEOUT);

  it("rejects the wrong password", async () => {
    const hash = await hashPassword(GOOD);
    expect(await verifyPassword("wrong password entirely", hash)).toBe(false);
  }, BCRYPT_TIMEOUT);

  it("rejects both salted hashes of the same password correctly", async () => {
    const a = await hashPassword(GOOD);
    const b = await hashPassword(GOOD);
    expect(await verifyPassword(GOOD, a)).toBe(true);
    expect(await verifyPassword(GOOD, b)).toBe(true);
  }, BCRYPT_TIMEOUT);

  it("returns false for a null or empty hash without throwing", async () => {
    // Each of these runs a comparison against the dummy hash so timing does
    // not reveal whether an account exists, which is why this needs headroom.
    expect(await verifyPassword(GOOD, null)).toBe(false);
    expect(await verifyPassword(GOOD, undefined)).toBe(false);
    expect(await verifyPassword(GOOD, "")).toBe(false);
  }, BCRYPT_TIMEOUT);

  it("returns false for a malformed hash rather than throwing", async () => {
    expect(await verifyPassword(GOOD, "not-a-bcrypt-hash")).toBe(false);
    expect(await verifyPassword(GOOD, "$2b$12$tooshort")).toBe(false);
  }, BCRYPT_TIMEOUT);
});

describe("isLocked", () => {
  const now = new Date("2026-12-07T12:00:00Z");

  it("is false when there is no lock", () => {
    expect(isLocked(null, now)).toBe(false);
    expect(isLocked(undefined, now)).toBe(false);
  });

  it("is true inside the window", () => {
    expect(isLocked(new Date(now.getTime() + 1000), now)).toBe(true);
  });

  it("is false once the window has passed", () => {
    expect(isLocked(new Date(now.getTime() - 1000), now)).toBe(false);
  });

  it("is false at the exact expiry instant", () => {
    expect(isLocked(new Date(now.getTime()), now)).toBe(false);
  });
});

describe("nextLockState", () => {
  const now = new Date("2026-12-07T12:00:00Z");

  it("increments the counter without locking below the limit", () => {
    const out = nextLockState(0, now);
    expect(out.failedAttempts).toBe(1);
    expect(out.lockedUntil).toBeNull();
  });

  it("locks on the attempt that reaches the limit", () => {
    const out = nextLockState(MAX_FAILED_ATTEMPTS - 1, now);
    expect(out.failedAttempts).toBe(MAX_FAILED_ATTEMPTS);
    expect(out.lockedUntil).not.toBeNull();
    expect(out.lockedUntil!.getTime()).toBe(now.getTime() + LOCKOUT_MS);
  });

  it("stays locked on further failures", () => {
    const out = nextLockState(MAX_FAILED_ATTEMPTS, now);
    expect(out.lockedUntil).not.toBeNull();
  });

  it("treats a negative prior count as zero", () => {
    expect(nextLockState(-5, now).failedAttempts).toBe(1);
  });
});

describe("shouldAuthorize", () => {
  const base = {
    passwordOk: true,
    hasPassword: true,
    isAdmin: true,
    locked: false,
  };

  it("authorizes when every condition holds", () => {
    expect(shouldAuthorize(base)).toBe(true);
  });

  it("refuses a wrong password", () => {
    expect(shouldAuthorize({ ...base, passwordOk: false })).toBe(false);
  });

  it("refuses an account with no password set", () => {
    // The common case: an allowlisted email that has only ever used magic link.
    expect(shouldAuthorize({ ...base, hasPassword: false })).toBe(false);
  });

  it("refuses a valid password for an email that is not an admin", () => {
    // Authentication is not authorization. A correct password for a
    // non-allowlisted address must not grant access.
    expect(shouldAuthorize({ ...base, isAdmin: false })).toBe(false);
  });

  it("refuses even a correct password while locked out", () => {
    expect(shouldAuthorize({ ...base, locked: true })).toBe(false);
  });

  it("refuses when several conditions fail at once", () => {
    expect(
      shouldAuthorize({
        passwordOk: false,
        hasPassword: false,
        isAdmin: false,
        locked: true,
      })
    ).toBe(false);
  });
});
