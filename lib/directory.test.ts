import { describe, expect, it } from "vitest";
import {
  DIRECTORY_DISCLOSURE,
  categoryHasProviders,
  effectiveTier,
  getProvider,
  isFeaturedActive,
  parseList,
  providersInCategory,
  shouldShowLicense,
  sortProviders,
  visibleProviders,
  type Provider,
} from "./directory";

const NOW = new Date("2026-12-07T12:00:00Z");

const provider = (over: Partial<Provider> = {}): Provider => ({
  slug: "test",
  name: "Test Provider",
  category: "agent",
  tier: "free",
  status: "active",
  ...over,
});

describe("isFeaturedActive", () => {
  it("is false for a free listing regardless of dates", () => {
    expect(isFeaturedActive(provider({ tier: "free", featuredUntil: "2030-01-01" }), NOW)).toBe(false);
  });

  it("is true for a paid tier with no expiry", () => {
    expect(isFeaturedActive(provider({ tier: "featured", featuredUntil: null }), NOW)).toBe(true);
  });

  it("honors the expiry date inclusively", () => {
    expect(isFeaturedActive(provider({ tier: "featured", featuredUntil: "2026-12-07" }), NOW)).toBe(true);
    expect(isFeaturedActive(provider({ tier: "featured", featuredUntil: "2026-12-06" }), NOW)).toBe(false);
  });
});

describe("effectiveTier", () => {
  it("demotes an expired paid tier to free", () => {
    expect(
      effectiveTier(provider({ tier: "spotlight", featuredUntil: "2026-01-01" }), NOW)
    ).toBe("free");
  });

  it("keeps a live paid tier", () => {
    expect(
      effectiveTier(provider({ tier: "spotlight", featuredUntil: "2027-01-01" }), NOW)
    ).toBe("spotlight");
  });
});

describe("sortProviders", () => {
  it("orders spotlight, then featured, then free", () => {
    const sorted = sortProviders(
      [
        provider({ slug: "f", name: "F", tier: "free" }),
        provider({ slug: "s", name: "S", tier: "spotlight" }),
        provider({ slug: "g", name: "G", tier: "featured" }),
      ],
      NOW
    );
    expect(sorted.map((p) => p.slug)).toEqual(["s", "g", "f"]);
  });

  it("alphabetizes within a tier", () => {
    const sorted = sortProviders(
      [
        provider({ slug: "b", name: "Beta" }),
        provider({ slug: "a", name: "Alpha" }),
      ],
      NOW
    );
    expect(sorted.map((p) => p.slug)).toEqual(["a", "b"]);
  });

  it("treats an expired paid listing as free for ordering", () => {
    const sorted = sortProviders(
      [
        provider({ slug: "expired", name: "Aaa", tier: "spotlight", featuredUntil: "2020-01-01" }),
        provider({ slug: "live", name: "Zzz", tier: "featured", featuredUntil: "2030-01-01" }),
      ],
      NOW
    );
    expect(sorted.map((p) => p.slug)).toEqual(["live", "expired"]);
  });

  it("does not mutate the input array", () => {
    const rows = [provider({ name: "B" }), provider({ name: "A" })];
    const copy = [...rows];
    sortProviders(rows, NOW);
    expect(rows).toEqual(copy);
  });
});

describe("visibility", () => {
  it("excludes hidden and pending providers", () => {
    const rows = [
      provider({ slug: "a", status: "active" }),
      provider({ slug: "h", status: "hidden" }),
      provider({ slug: "p", status: "pending" }),
    ];
    expect(visibleProviders(rows).map((p) => p.slug)).toEqual(["a"]);
  });

  it("fails closed for an unknown slug", () => {
    const rows = [provider({ slug: "hidden-one", status: "hidden" })];
    expect(getProvider(rows, "hidden-one")).toBeUndefined();
    expect(getProvider(rows, "nope")).toBeUndefined();
  });
});

describe("providersInCategory", () => {
  it("filters by category and applies display order", () => {
    const rows = [
      provider({ slug: "agent-free", category: "agent", name: "Zed" }),
      provider({ slug: "agent-paid", category: "agent", name: "Aaa", tier: "featured" }),
      provider({ slug: "inspector", category: "inspector", name: "Aaa" }),
    ];
    expect(providersInCategory(rows, "agent", NOW).map((p) => p.slug)).toEqual([
      "agent-paid",
      "agent-free",
    ]);
  });

  it("reports emptiness per category", () => {
    const rows = [provider({ category: "agent" })];
    expect(categoryHasProviders(rows, "agent")).toBe(true);
    expect(categoryHasProviders(rows, "mover")).toBe(false);
  });
});

describe("shouldShowLicense", () => {
  it("shows the license for licensed categories only", () => {
    expect(shouldShowLicense(provider({ licenseNumber: "12345", category: "agent" }))).toBe(true);
    expect(shouldShowLicense(provider({ licenseNumber: "12345", category: "mover" }))).toBe(false);
    expect(shouldShowLicense(provider({ licenseNumber: null, category: "agent" }))).toBe(false);
  });
});

describe("parseList", () => {
  it("parses a JSON string array", () => {
    expect(parseList('["a","b"]')).toEqual(["a", "b"]);
  });

  it("returns an empty array for null, malformed, or non-array JSON", () => {
    expect(parseList(null)).toEqual([]);
    expect(parseList(undefined)).toEqual([]);
    expect(parseList("not json")).toEqual([]);
    expect(parseList('{"a":1}')).toEqual([]);
  });

  it("drops non-string entries", () => {
    expect(parseList('["a",1,null,"b"]')).toEqual(["a", "b"]);
  });
});

describe("DIRECTORY_DISCLOSURE", () => {
  it("states the no-brokerage and no-per-lead positions", () => {
    expect(DIRECTORY_DISCLOSURE).toContain("not a real estate brokerage");
    expect(DIRECTORY_DISCLOSURE).toContain("never a fee per lead");
  });
});
