import { describe, expect, it } from "vitest";
import {
  AFFILIATE_REL,
  DEFAULT_PROGRAMS,
  affiliateHref,
  isSafeDestination,
  programsFor,
  programsForSurface,
  resolveDestination,
  subidFor,
  type AffiliateProgram,
} from "./affiliates";

const prog = (over: Partial<AffiliateProgram> = {}): AffiliateProgram => ({
  slug: "test",
  name: "Test",
  category: "insurance",
  urlTemplate: "https://example.com/?subid={subid}",
  priority: 10,
  active: true,
  ...over,
});

describe("programsFor", () => {
  it("returns only active programs of the requested category", () => {
    const programs = [
      prog({ slug: "a", category: "insurance" }),
      prog({ slug: "b", category: "insurance", active: false }),
      prog({ slug: "c", category: "mortgage" }),
    ];
    expect(programsFor("insurance", programs).map((p) => p.slug)).toEqual(["a"]);
  });

  it("orders by priority ascending", () => {
    const programs = [
      prog({ slug: "late", priority: 90 }),
      prog({ slug: "early", priority: 5 }),
    ];
    expect(programsFor("insurance", programs).map((p) => p.slug)).toEqual([
      "early",
      "late",
    ]);
  });

  it("breaks priority ties by slug for a stable order", () => {
    const programs = [
      prog({ slug: "zeta", priority: 10 }),
      prog({ slug: "alpha", priority: 10 }),
    ];
    expect(programsFor("insurance", programs).map((p) => p.slug)).toEqual([
      "alpha",
      "zeta",
    ]);
  });
});

describe("programsForSurface", () => {
  it("returns nothing for surfaces with no affiliate intent", () => {
    expect(programsForSurface("hero")).toEqual([]);
    expect(programsForSurface("directory")).toEqual([]);
  });

  it("returns insurance and inspection programs on a lookup result", () => {
    const out = programsForSurface("result");
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((p) => p.category === "insurance" || p.category === "inspection")).toBe(true);
  });

  it("never returns an inactive program", () => {
    const programs = [prog({ slug: "off", category: "insurance", active: false })];
    expect(programsForSurface("result", programs)).toEqual([]);
  });
});

describe("subidFor", () => {
  it("builds a stable token from surface and placement", () => {
    expect(subidFor("neighborhood-west-asheville", "neighborhood")).toBe(
      "avr-neighborhood-neighborhood-west-asheville"
    );
  });

  it("strips characters that would break a query string", () => {
    expect(subidFor("a b&c?d", "result")).toBe("avr-result-a-b-c-d");
  });

  it("caps the length so a vendor never rejects it", () => {
    const long = subidFor("x".repeat(200), "result");
    expect(long.length).toBeLessThanOrEqual("avr-result-".length + 40);
  });

  it("produces the same token for the same input", () => {
    expect(subidFor("p", "s")).toBe(subidFor("p", "s"));
  });
});

describe("affiliateHref", () => {
  it("routes through the internal redirect with the placement attached", () => {
    expect(affiliateHref("flood-insurance-quotes", "result")).toBe(
      "/go/flood-insurance-quotes?p=result"
    );
  });
});

describe("resolveDestination", () => {
  it("substitutes the encoded token into the template", () => {
    expect(resolveDestination(prog(), "avr-result-x")).toBe(
      "https://example.com/?subid=avr-result-x"
    );
  });

  it("leaves a template without a token intact", () => {
    const p = prog({ urlTemplate: "https://example.com/plain" });
    expect(resolveDestination(p, "token")).toBe("https://example.com/plain");
  });
});

describe("isSafeDestination", () => {
  it("accepts http and https", () => {
    expect(isSafeDestination("https://example.com")).toBe(true);
    expect(isSafeDestination("http://example.com")).toBe(true);
  });

  it("rejects javascript, data, and malformed URLs", () => {
    expect(isSafeDestination("javascript:alert(1)")).toBe(false);
    expect(isSafeDestination("data:text/html,x")).toBe(false);
    expect(isSafeDestination("not a url")).toBe(false);
    expect(isSafeDestination("")).toBe(false);
  });
});

describe("seed programs", () => {
  it("has unique slugs and https destinations", () => {
    const slugs = DEFAULT_PROGRAMS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of DEFAULT_PROGRAMS) {
      expect(isSafeDestination(p.urlTemplate)).toBe(true);
    }
  });

  it("carries the sponsored rel attribute", () => {
    expect(AFFILIATE_REL).toContain("sponsored");
    expect(AFFILIATE_REL).toContain("nofollow");
    expect(AFFILIATE_REL).toContain("noopener");
  });
});
