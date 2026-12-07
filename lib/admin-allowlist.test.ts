import { describe, expect, it } from "vitest";
import { DEFAULT_ADMIN_EMAILS, adminEmails, isAdminEmail } from "./admin-allowlist";

describe("adminEmails", () => {
  it("parses a comma-separated list, lowercased and trimmed", () => {
    expect(adminEmails(" A@B.com , c@d.com ")).toEqual(["a@b.com", "c@d.com"]);
  });

  it("falls back to the documented default when unset or blank", () => {
    expect(adminEmails(undefined)).toEqual(DEFAULT_ADMIN_EMAILS);
    expect(adminEmails("")).toEqual(DEFAULT_ADMIN_EMAILS);
    expect(adminEmails("   ,  , ")).toEqual(DEFAULT_ADMIN_EMAILS);
  });

  it("defaults to the owner address", () => {
    expect(DEFAULT_ADMIN_EMAILS).toContain("buildveloper@gmail.com");
  });
});

describe("isAdminEmail", () => {
  it("accepts an allowlisted email, case-insensitively", () => {
    expect(isAdminEmail("buildveloper@gmail.com", undefined)).toBe(true);
    expect(isAdminEmail("Buildveloper@Gmail.com", undefined)).toBe(true);
  });

  it("rejects an email that is not on the list", () => {
    expect(isAdminEmail("someone@else.com", undefined)).toBe(false);
  });

  it("rejects a missing email — an anonymous session is never admin", () => {
    expect(isAdminEmail(null, undefined)).toBe(false);
    expect(isAdminEmail(undefined, undefined)).toBe(false);
    expect(isAdminEmail("", undefined)).toBe(false);
  });

  it("honors an explicit list over the default", () => {
    expect(isAdminEmail("buildveloper@gmail.com", "other@x.com")).toBe(false);
    expect(isAdminEmail("other@x.com", "other@x.com")).toBe(true);
  });
});
