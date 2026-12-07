import { describe, expect, it, vi, afterEach } from "vitest";
import {
  LEAD_SOURCES,
  buildLeadRow,
  hashIp,
  notifyLead,
  validateLead,
} from "./lead";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("validateLead", () => {
  const base = { email: "ada@example.com", source: "neighborhood" as const };

  it("accepts a minimal valid submission", () => {
    const out = validateLead(base);
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.payload.email).toBe("ada@example.com");
      expect(out.payload.source).toBe("neighborhood");
    }
  });

  it("trims and normalizes the email", () => {
    const out = validateLead({ ...base, email: "  ada@example.com  " });
    expect(out.ok && out.payload.email).toBe("ada@example.com");
  });

  it("rejects a missing or malformed email", () => {
    for (const email of [undefined, "", "not-an-email", "a@b", "a b@c.com"]) {
      const out = validateLead({ ...base, email });
      expect(out.ok).toBe(false);
    }
  });

  it("rejects an email longer than 254 characters", () => {
    const out = validateLead({ ...base, email: `${"a".repeat(250)}@x.com` });
    expect(out.ok).toBe(false);
  });

  it("rejects an unknown or missing source", () => {
    expect(validateLead({ email: base.email }).ok).toBe(false);
    expect(validateLead({ ...base, source: "made-up" }).ok).toBe(false);
  });

  it("accepts every documented source", () => {
    for (const source of LEAD_SOURCES) {
      const out = validateLead({ email: base.email, source });
      expect(out.ok, `source ${source} should be accepted`).toBe(true);
    }
  });

  it("rejects a filled honeypot", () => {
    expect(validateLead({ ...base, _honey: "bot" }).ok).toBe(false);
  });

  it("allows an empty honeypot", () => {
    expect(validateLead({ ...base, _honey: "" }).ok).toBe(true);
  });

  it("caps long free-text fields instead of failing the submission", () => {
    const out = validateLead({
      ...base,
      message: "x".repeat(5000),
      name: "n".repeat(500),
      phone: "1".repeat(100),
      address: "a".repeat(500),
    });
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.payload.message?.length).toBe(1000);
      expect(out.payload.name?.length).toBe(120);
      expect(out.payload.phone?.length).toBe(40);
      expect(out.payload.address?.length).toBe(200);
    }
  });

  it("drops a whitespace-only optional field rather than storing an empty string", () => {
    const out = validateLead({ ...base, name: "   ", message: "\n\t " });
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.payload.name).toBeUndefined();
      expect(out.payload.message).toBeUndefined();
    }
  });

  it("accepts only a well-formed 5-digit ZIP", () => {
    expect(validateLead({ ...base, zip: "28801" }).ok).toBe(true);
    const bad = validateLead({ ...base, zip: "2880" });
    expect(bad.ok && bad.payload.zip).toBeUndefined();
  });

  it("keeps context panel names and caps the list", () => {
    const out = validateLead({
      ...base,
      contextPanels: ["flood", "str", "recovery", "schools", "x", "y", "z", "w", "v"],
    });
    expect(out.ok && out.payload.contextPanels?.length).toBe(8);
  });

  it("treats consent as strictly boolean", () => {
    const yes = validateLead({ ...base, consent: true });
    const stringy = validateLead({ ...base, consent: "true" });
    expect(yes.ok && yes.payload.consent).toBe(true);
    expect(stringy.ok && stringy.payload.consent).toBe(false);
  });

  it("rejects non-object input", () => {
    for (const input of [null, undefined, "string", 42, []]) {
      expect(validateLead(input).ok).toBe(false);
    }
  });
});

describe("hashIp", () => {
  it("returns undefined when no salt is configured", () => {
    vi.stubEnv("IP_HASH_SALT", "");
    expect(hashIp("203.0.113.9")).toBeUndefined();
  });

  it("returns undefined for a missing ip", () => {
    vi.stubEnv("IP_HASH_SALT", "salt");
    expect(hashIp(undefined)).toBeUndefined();
    expect(hashIp("")).toBeUndefined();
  });

  it("produces a stable, salted, fixed-length hash that is not the raw ip", () => {
    vi.stubEnv("IP_HASH_SALT", "salt");
    const a = hashIp("203.0.113.9");
    const b = hashIp("203.0.113.9");
    expect(a).toBe(b);
    expect(a).toHaveLength(32);
    expect(a).not.toContain("203");
  });

  it("produces a different hash for a different salt", () => {
    vi.stubEnv("IP_HASH_SALT", "salt-a");
    const a = hashIp("203.0.113.9");
    vi.stubEnv("IP_HASH_SALT", "salt-b");
    const b = hashIp("203.0.113.9");
    expect(a).not.toBe(b);
  });
});

describe("buildLeadRow", () => {
  const now = new Date("2026-12-07T12:00:00Z");

  it("carries no price, value, or commission field", () => {
    // NC G.S. 93A compliance: a lead row cannot express economic value.
    const row = buildLeadRow({ email: "a@b.com", source: "guide" }, { now });
    const keys = Object.keys(row).join(" ");
    expect(keys).not.toContain("value");
    expect(keys).not.toContain("price");
    expect(keys).not.toContain("commission");
    expect(keys).not.toContain("revenue");
  });

  it("defaults status to new and stamps the creation time", () => {
    const row = buildLeadRow({ email: "a@b.com", source: "guide" }, { now });
    expect(row.status).toBe("new");
    expect(row.createdAt).toBe(now);
  });

  it("records consent time only when consent was given", () => {
    const withConsent = buildLeadRow(
      { email: "a@b.com", source: "guide", consent: true },
      { now }
    );
    const without = buildLeadRow({ email: "a@b.com", source: "guide" }, { now });
    expect(withConsent.consentAt).toBe(now);
    expect(without.consentAt).toBeNull();
  });

  it("serializes context panels as JSON and null when absent", () => {
    const withPanels = buildLeadRow({
      email: "a@b.com",
      source: "address_result",
      contextPanels: ["flood", "str"],
    });
    expect(withPanels.contextPanels).toBe('["flood","str"]');

    const without = buildLeadRow({ email: "a@b.com", source: "guide" });
    expect(without.contextPanels).toBeNull();
  });

  it("generates a unique id per row", () => {
    const a = buildLeadRow({ email: "a@b.com", source: "guide" });
    const b = buildLeadRow({ email: "a@b.com", source: "guide" });
    expect(a.id).not.toBe(b.id);
  });

  it("never stores a raw ip — only the salted hash", () => {
    vi.stubEnv("IP_HASH_SALT", "salt");
    const row = buildLeadRow(
      { email: "a@b.com", source: "guide" },
      { ip: "203.0.113.9", now }
    );
    expect(row.ipHash).toBeTruthy();
    expect(row.ipHash).not.toContain("203.0.113.9");
    expect(JSON.stringify(row)).not.toContain("203.0.113.9");
  });
});

describe("notifyLead", () => {
  const payload = { email: "ada@example.com", source: "guide" as const };

  it("fails without configuration rather than silently pretending to send", async () => {
    vi.stubEnv("AUTH_RESEND_KEY", "");
    vi.stubEnv("LEAD_NOTIFICATION_EMAIL", "");
    vi.stubEnv("FORMSUBMIT_EMAIL", "");
    const out = await notifyLead(payload);
    expect(out.ok).toBe(false);
    expect(out.detail).toContain("not configured");
  });

  it("succeeds on a 2xx response carrying a message id", async () => {
    vi.stubEnv("AUTH_RESEND_KEY", "key");
    vi.stubEnv("LEAD_NOTIFICATION_EMAIL", "owner@example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ id: "msg_1" }), { status: 200 })
      )
    );
    expect(await notifyLead(payload)).toEqual({ ok: true });
  });

  it("reports a non-2xx response as a failure with the status", async () => {
    vi.stubEnv("AUTH_RESEND_KEY", "key");
    vi.stubEnv("LEAD_NOTIFICATION_EMAIL", "owner@example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 422 }))
    );
    const out = await notifyLead(payload);
    expect(out.ok).toBe(false);
    expect(out.detail).toContain("422");
  });

  it("treats a 2xx with no message id as a failure", async () => {
    vi.stubEnv("AUTH_RESEND_KEY", "key");
    vi.stubEnv("LEAD_NOTIFICATION_EMAIL", "owner@example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 200 }))
    );
    expect((await notifyLead(payload)).ok).toBe(false);
  });

  it("reports a thrown transport error as a failure, never a success", async () => {
    vi.stubEnv("AUTH_RESEND_KEY", "key");
    vi.stubEnv("LEAD_NOTIFICATION_EMAIL", "owner@example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );
    const out = await notifyLead(payload);
    expect(out.ok).toBe(false);
    expect(out.detail).toContain("unreachable");
  });
});
