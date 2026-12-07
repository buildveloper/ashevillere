import { describe, expect, it } from "vitest";
import {
  activeSponsors,
  bookedRevenueCents,
  expiringSoon,
  groupByTier,
  isTierActive,
  type SponsorRow,
} from "./sponsors";

const NOW = new Date("2026-12-07T12:00:00Z");

function row(over: Partial<SponsorRow> = {}): SponsorRow {
  return {
    id: "s1",
    name: "Blue Ridge Inspections",
    tier: "directory",
    activeFrom: "2026-12-01",
    activeTo: "2026-12-31",
    priceCents: 25_000,
    ...over,
  };
}

describe("activeSponsors", () => {
  it("keeps a placement whose window includes today (inclusive on both ends)", () => {
    expect(activeSponsors([row()], NOW)).toHaveLength(1);
    expect(
      activeSponsors([row({ activeFrom: "2026-12-07", activeTo: "2026-12-07" })], NOW)
    ).toHaveLength(1);
  });

  it("drops placements before and after their window", () => {
    expect(
      activeSponsors([row({ activeFrom: "2026-11-01", activeTo: "2026-12-06" })], NOW)
    ).toHaveLength(0);
    expect(
      activeSponsors([row({ activeFrom: "2026-12-08", activeTo: "2026-12-31" })], NOW)
    ).toHaveLength(0);
  });

  it("orders spotlight before featured before directory", () => {
    const rows = [
      row({ id: "d", name: "A Directory", tier: "directory" }),
      row({ id: "f", name: "Z Featured", tier: "featured" }),
      row({ id: "s", name: "M Spotlight", tier: "spotlight" }),
    ];
    expect(activeSponsors(rows, NOW).map((s) => s.tier)).toEqual([
      "spotlight",
      "featured",
      "directory",
    ]);
  });

  it("breaks ties within a tier by name", () => {
    const rows = [
      row({ id: "b", name: "Beacon", tier: "featured" }),
      row({ id: "a", name: "Anchor", tier: "featured" }),
    ];
    expect(activeSponsors(rows, NOW).map((s) => s.name)).toEqual([
      "Anchor",
      "Beacon",
    ]);
  });
});

describe("isTierActive", () => {
  it("is true only inside the window", () => {
    expect(isTierActive(row(), NOW)).toBe(true);
    expect(isTierActive(row({ activeTo: "2026-12-06" }), NOW)).toBe(false);
  });
});

describe("expiringSoon", () => {
  it("returns placements ending inside the horizon, soonest first", () => {
    const rows = [
      row({ id: "later", activeTo: "2026-12-28" }),
      row({ id: "soon", activeTo: "2026-12-10" }),
      row({ id: "far", activeTo: "2027-06-01" }),
      row({ id: "past", activeTo: "2026-12-01" }),
    ];
    expect(expiringSoon(rows, 30, NOW).map((s) => s.id)).toEqual([
      "soon",
      "later",
    ]);
  });
});

describe("bookedRevenueCents", () => {
  it("sums only placements active in the window, and counts zero as zero", () => {
    const rows = [
      row({ id: "a", priceCents: 25_000 }),
      row({ id: "b", priceCents: 50_000 }),
      row({ id: "gone", priceCents: 99_000, activeTo: "2026-01-01" }),
      row({ id: "unknown", priceCents: undefined }),
    ];
    expect(bookedRevenueCents(rows, NOW)).toBe(75_000);
  });

  it("never returns a negative revenue", () => {
    expect(bookedRevenueCents([row({ priceCents: -5_000 })], NOW)).toBe(0);
  });

  it("is zero when nothing is active", () => {
    expect(bookedRevenueCents([], NOW)).toBe(0);
  });
});

describe("groupByTier", () => {
  it("splits the three tiers and leaves no tier undefined", () => {
    const grouped = groupByTier([
      row({ id: "1", tier: "spotlight" }),
      row({ id: "2", tier: "featured" }),
      row({ id: "3", tier: "directory" }),
      row({ id: "4", tier: "directory" }),
    ]);
    expect(grouped.spotlight.map((s) => s.id)).toEqual(["1"]);
    expect(grouped.featured.map((s) => s.id)).toEqual(["2"]);
    expect(grouped.directory.map((s) => s.id)).toEqual(["3", "4"]);
  });
});
