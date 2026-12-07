import { describe, expect, it, vi, afterEach } from "vitest";
import {
  buildSubscriberRow,
  newsletterLinks,
  signToken,
  validateNewsletter,
  verifyToken,
} from "./newsletter";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("validateNewsletter", () => {
  it("accepts and lowercases a valid email", () => {
    const out = validateNewsletter({ email: "  Ada@Example.COM " });
    expect(out.ok && out.payload.email).toBe("ada@example.com");
  });

  it("rejects malformed emails", () => {
    for (const email of [undefined, "", "nope", "a@b", 42]) {
      expect(validateNewsletter({ email }).ok).toBe(false);
    }
  });

  it("rejects a filled honeypot", () => {
    expect(validateNewsletter({ email: "a@b.com", _honey: "x" }).ok).toBe(false);
  });
});

describe("signToken / verifyToken", () => {
  it("produces a deterministic 32-char token", () => {
    vi.stubEnv("NEWSLETTER_CONFIRM_SECRET", "secret");
    const a = signToken("sub_1", "confirm");
    expect(a).toBe(signToken("sub_1", "confirm"));
    expect(a).toHaveLength(32);
  });

  it("cannot be reused across purposes", () => {
    vi.stubEnv("NEWSLETTER_CONFIRM_SECRET", "secret");
    expect(signToken("sub_1", "confirm")).not.toBe(signToken("sub_1", "unsubscribe"));
  });

  it("verifies a correct token and rejects a wrong one", () => {
    vi.stubEnv("NEWSLETTER_CONFIRM_SECRET", "secret");
    const token = signToken("sub_1", "confirm");
    expect(verifyToken("sub_1", token, "confirm")).toBe(true);
    expect(verifyToken("sub_1", token, "unsubscribe")).toBe(false);
    expect(verifyToken("sub_2", token, "confirm")).toBe(false);
    expect(verifyToken("sub_1", "deadbeef", "confirm")).toBe(false);
  });

  it("refuses to mint a token when no secret is configured", () => {
    vi.stubEnv("NEWSLETTER_CONFIRM_SECRET", "");
    expect(() => signToken("sub_1", "confirm")).toThrow();
    expect(verifyToken("sub_1", "anything", "confirm")).toBe(false);
  });
});

describe("newsletterLinks", () => {
  it("builds confirm and unsubscribe URLs with distinct tokens", () => {
    vi.stubEnv("NEWSLETTER_CONFIRM_SECRET", "secret");
    const links = newsletterLinks("sub_1", "https://example.com");
    expect(links.confirm).toContain("https://example.com/newsletter/confirm?id=sub_1");
    expect(links.unsubscribe).toContain("https://example.com/newsletter/unsubscribe?id=sub_1");
    expect(links.confirm).not.toBe(links.unsubscribe);
  });
});

describe("buildSubscriberRow", () => {
  it("starts unconfirmed with both tokens set", () => {
    vi.stubEnv("NEWSLETTER_CONFIRM_SECRET", "secret");
    const row = buildSubscriberRow("a@b.com", { source: "footer" });
    expect(row.confirmedAt).toBeNull();
    expect(row.confirmToken).toHaveLength(32);
    expect(row.unsubscribeToken).toHaveLength(32);
    expect(row.confirmToken).not.toBe(row.unsubscribeToken);
    expect(row.source).toBe("footer");
  });

  it("stamps the creation time", () => {
    vi.stubEnv("NEWSLETTER_CONFIRM_SECRET", "secret");
    const now = new Date("2026-12-07T12:00:00Z");
    expect(buildSubscriberRow("a@b.com", { now }).createdAt).toBe(now);
  });
});
