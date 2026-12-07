import { describe, expect, it } from "vitest";
import { hashRateKey } from "./rate-limit-key";

describe("hashRateKey", () => {
  it("produces a stable 32-character hash", () => {
    const a = hashRateKey("signin:203.0.113.9");
    expect(a).toBe(hashRateKey("signin:203.0.113.9"));
    expect(a).toHaveLength(32);
  });

  it("never returns the raw key", () => {
    const key = "signin:203.0.113.9";
    expect(hashRateKey(key)).not.toContain("203.0.113.9");
  });

  it("separates different keys", () => {
    expect(hashRateKey("signin:a")).not.toBe(hashRateKey("signin:b"));
  });

  it("separates the two buckets for the same address", () => {
    // Password attempts must not consume the magic-link budget, so the bucket
    // name is part of the hashed input.
    expect(hashRateKey("signin:1.2.3.4")).not.toBe(
      hashRateKey("credentials:1.2.3.4")
    );
  });

  it("changes when the salt changes", () => {
    const original = process.env.IP_HASH_SALT;
    process.env.IP_HASH_SALT = "salt-a";
    const a = hashRateKey("k");
    process.env.IP_HASH_SALT = "salt-b";
    const b = hashRateKey("k");
    process.env.IP_HASH_SALT = original;
    expect(a).not.toBe(b);
  });

  it("is deterministic when no salt is configured", () => {
    const original = process.env.IP_HASH_SALT;
    delete process.env.IP_HASH_SALT;
    const a = hashRateKey("k");
    const b = hashRateKey("k");
    process.env.IP_HASH_SALT = original;
    expect(a).toBe(b);
    expect(a).toHaveLength(32);
  });
});
