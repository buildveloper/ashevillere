import { describe, expect, it } from "vitest";
import {
  GUIDES,
  GUIDE_CATEGORY_LABELS,
  getGuide,
  relatedGuidesFor,
  sectionId,
} from "./guides";

describe("guide content", () => {
  it("has unique slugs", () => {
    const slugs = GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("labels every category used by a guide", () => {
    for (const g of GUIDES) {
      expect(GUIDE_CATEGORY_LABELS[g.category]).toBeTruthy();
    }
  });

  it("opens every guide with a direct answer long enough to be a meta description", () => {
    for (const g of GUIDES) {
      // Too short and it is not a real direct answer; too long and it is
      // truncated in results and in answer engines.
      expect(g.answer.length).toBeGreaterThan(120);
      expect(g.answer.length).toBeLessThan(700);
    }
  });

  it("cites at least one https source per guide, with an as-of note", () => {
    for (const g of GUIDES) {
      expect(g.sources.length).toBeGreaterThan(0);
      for (const source of g.sources) {
        expect(source.label.length).toBeGreaterThan(0);
        expect(source.url.startsWith("https://")).toBe(true);
        expect(source.lastUpdated.length).toBeGreaterThan(0);
      }
    }
  });

  it("gives every guide at least two sections with body text", () => {
    for (const g of GUIDES) {
      expect(g.sections.length).toBeGreaterThanOrEqual(2);
      for (const s of g.sections) {
        expect(s.heading.length).toBeGreaterThan(0);
        expect(s.body.length).toBeGreaterThan(0);
      }
    }
  });

  it("resolves every related guide slug", () => {
    for (const g of GUIDES) {
      for (const slug of g.relatedGuides ?? []) {
        expect(getGuide(slug), `${g.slug} references unknown guide "${slug}"`).toBeDefined();
      }
    }
  });

  it("never presents a dollar figure as a market claim", () => {
    // Guides describe frameworks and cite sources; they do not quote prices.
    // The tax guide exception lives in blog.ts, not here.
    for (const g of GUIDES) {
      expect(g.answer).not.toMatch(/\$\s?\d[\d,]*\s?(k|K)?\s*(median|average)/i);
    }
  });

  it("keeps every Spanish body complete enough to render", () => {
    for (const g of GUIDES) {
      if (!g.es) continue;
      expect(g.es.title.length).toBeGreaterThan(0);
      expect(g.es.answer.length).toBeGreaterThan(100);
      expect(g.es.sections.length).toBeGreaterThanOrEqual(2);
      for (const s of g.es.sections) {
        expect(s.heading.length).toBeGreaterThan(0);
        expect(s.body.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("relatedGuidesFor", () => {
  it("returns at most three and never the guide itself", () => {
    for (const g of GUIDES) {
      const related = relatedGuidesFor(g);
      expect(related.length).toBeLessThanOrEqual(3);
      expect(related.map((r) => r.slug)).not.toContain(g.slug);
    }
  });

  it("falls back to the same category when explicit relations are thin", () => {
    const bare = { ...GUIDES[0], slug: "bare-test", relatedGuides: [] };
    const related = relatedGuidesFor(bare);
    expect(related.length).toBeGreaterThan(0);
    expect(related.every((r) => r.slug !== "bare-test")).toBe(true);
  });
});

describe("sectionId", () => {
  it("derives a stable anchor from the heading", () => {
    expect(
      sectionId({ heading: "The letters, and what triggers it", body: [] })
    ).toBe("the-letters-and-what-triggers-it");
  });

  it("honors an explicit id", () => {
    expect(sectionId({ heading: "Ignored", body: [], id: "custom" })).toBe(
      "custom"
    );
  });

  it("strips leading and trailing punctuation", () => {
    expect(sectionId({ heading: "— What changed —", body: [] })).toBe(
      "what-changed"
    );
  });
});
