import { describe, expect, it } from "vitest";
import {
  NEIGHBORHOODS,
  REGION_LABELS,
  getNeighborhood,
  neighborhoodForZip,
  neighborhoodsByRegion,
  neighborsOf,
  type Neighborhood,
} from "./neighborhoods";

// Buncombe County bounding box (slightly padded) — a coordinate outside this
// is a typo that would put the map pin in the wrong county or the ocean.
const BUNCOMBE = { minLng: -83.0, maxLng: -82.1, minLat: 35.3, maxLat: 35.9 };

describe("neighborhood content", () => {
  it("has unique slugs", () => {
    const slugs = NEIGHBORHOODS.map((n) => n.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("covers at least 18 areas", () => {
    expect(NEIGHBORHOODS.length).toBeGreaterThanOrEqual(18);
  });

  it("labels every region used by a neighborhood", () => {
    for (const n of NEIGHBORHOODS) {
      expect(REGION_LABELS[n.region]).toBeTruthy();
    }
  });

  it("places every map center inside Buncombe County with sane zoom", () => {
    for (const n of NEIGHBORHOODS) {
      const [lng, lat] = n.center;
      expect(Number.isFinite(lng)).toBe(true);
      expect(Number.isFinite(lat)).toBe(true);
      expect(lng).toBeGreaterThan(BUNCOMBE.minLng);
      expect(lng).toBeLessThan(BUNCOMBE.maxLng);
      expect(lat).toBeGreaterThan(BUNCOMBE.minLat);
      expect(lat).toBeLessThan(BUNCOMBE.maxLat);
      expect(n.zoom).toBeGreaterThanOrEqual(10);
      expect(n.zoom).toBeLessThanOrEqual(17);
    }
  });

  it("gives every neighborhood flood and STR notes plus at least one FAQ", () => {
    for (const n of NEIGHBORHOODS) {
      expect(n.floodNote.length).toBeGreaterThan(80);
      expect(n.strNote.length).toBeGreaterThan(80);
      expect(n.faqs.length).toBeGreaterThanOrEqual(1);
      for (const faq of n.faqs) {
        expect(faq.q.length).toBeGreaterThan(0);
        expect(faq.a.length).toBeGreaterThan(40);
      }
    }
  });

  it("resolves every related slug to a real neighborhood", () => {
    for (const n of NEIGHBORHOODS) {
      for (const slug of n.relatedSlugs) {
        expect(
          getNeighborhood(slug),
          `${n.slug} references unknown related slug "${slug}"`
        ).toBeDefined();
      }
    }
  });

  it("never relates a neighborhood to itself", () => {
    for (const n of NEIGHBORHOODS) {
      expect(n.relatedSlugs).not.toContain(n.slug);
    }
  });

  it("never states a dollar price in the qualitative price band", () => {
    // The price band is deliberately qualitative. A dollar sign here would
    // mean someone reintroduced an unsourced market number.
    for (const n of NEIGHBORHOODS) {
      expect(n.priceContext.band).not.toMatch(/\$\s?\d/);
      for (const driver of n.priceContext.drivers) {
        expect(driver).not.toMatch(/\$\s?\d/);
      }
    }
  });

  it("lists at least one ZIP per neighborhood", () => {
    for (const n of NEIGHBORHOODS) {
      expect(n.zipCodes.length).toBeGreaterThan(0);
      for (const zip of n.zipCodes) {
        expect(zip).toMatch(/^\d{5}$/);
      }
    }
  });
});

describe("neighborsOf", () => {
  it("returns at most three, and never the neighborhood itself", () => {
    for (const n of NEIGHBORHOODS) {
      const related = neighborsOf(n);
      expect(related.length).toBeLessThanOrEqual(3);
      expect(related.map((r) => r.slug)).not.toContain(n.slug);
    }
  });

  it("fills from the same region when explicit relations are thin", () => {
    const sparse: Neighborhood = {
      ...NEIGHBORHOODS[0],
      slug: "test-sparse",
      region: "valley",
      relatedSlugs: [],
    };
    const related = neighborsOf(sparse);
    expect(related.length).toBeGreaterThan(0);
    expect(related.every((r) => r.region === "valley")).toBe(true);
  });
});

describe("neighborhoodForZip", () => {
  it("returns a neighborhood for an unambiguous ZIP", () => {
    expect(neighborhoodForZip("28711")?.slug).toBe("black-mountain");
  });

  it("returns undefined for a ZIP shared by several neighborhoods", () => {
    // 28801 spans downtown, Montford, South Slope and the River Arts District.
    expect(neighborhoodForZip("28801")).toBeUndefined();
  });

  it("returns undefined for unknown or missing ZIPs", () => {
    expect(neighborhoodForZip("90210")).toBeUndefined();
    expect(neighborhoodForZip(undefined)).toBeUndefined();
    expect(neighborhoodForZip("")).toBeUndefined();
  });
});

describe("neighborhoodsByRegion", () => {
  it("returns every region in display order with no empty group", () => {
    const groups = neighborhoodsByRegion();
    expect(groups.map((g) => g.region)).toEqual([
      "city",
      "north",
      "west",
      "south",
      "east",
      "valley",
    ]);
    for (const group of groups) {
      expect(group.items.length).toBeGreaterThan(0);
      expect(group.items.every((n) => n.region === group.region)).toBe(true);
    }
  });

  it("accounts for every neighborhood exactly once", () => {
    const total = neighborhoodsByRegion().reduce(
      (sum, g) => sum + g.items.length,
      0
    );
    expect(total).toBe(NEIGHBORHOODS.length);
  });
});
