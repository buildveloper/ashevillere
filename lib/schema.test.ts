import { describe, expect, it } from "vitest";
import {
  SITE_URL,
  articleSchema,
  breadcrumbSchema,
  faqPageSchema,
  graph,
  guideSchema,
  itemListSchema,
  localBusinessSchema,
  organizationSchema,
  placeSchema,
  serviceSchema,
  websiteSchema,
} from "./schema";

describe("organizationSchema", () => {
  it("declares the site is not a brokerage", () => {
    const org = organizationSchema();
    expect(org["@type"]).toBe("Organization");
    expect(JSON.stringify(org)).toContain("not a real estate brokerage");
  });

  it("scopes itself to Buncombe County", () => {
    expect(JSON.stringify(organizationSchema())).toContain("Buncombe County");
  });
});

describe("websiteSchema", () => {
  it("declares both languages and a search action", () => {
    const site = websiteSchema();
    expect(site.inLanguage).toEqual(["en", "es"]);
    expect(JSON.stringify(site)).toContain("/lookup?address=");
  });
});

describe("breadcrumbSchema", () => {
  it("positions items from 1 and absolutizes paths", () => {
    const crumbs = breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Guides", path: "/guides" },
    ]);
    const items = crumbs.itemListElement as Array<Record<string, unknown>>;
    expect(items[0].position).toBe(1);
    expect(items[1].item).toBe(`${SITE_URL}/guides`);
  });

  it("leaves an already-absolute item untouched", () => {
    const crumbs = breadcrumbSchema([{ name: "X", path: "https://example.com/x" }]);
    const items = crumbs.itemListElement as Array<Record<string, unknown>>;
    expect(items[0].item).toBe("https://example.com/x");
  });
});

describe("faqPageSchema", () => {
  it("maps exactly one Question per visible FAQ", () => {
    const faqs = [
      { q: "Q1?", a: "A1." },
      { q: "Q2?", a: "A2." },
    ];
    const schema = faqPageSchema(faqs);
    const entities = schema.mainEntity as Array<Record<string, unknown>>;
    expect(entities).toHaveLength(faqs.length);
    expect(entities.map((e) => e.name)).toEqual(["Q1?", "Q2?"]);
  });

  it("produces an empty mainEntity for no FAQs", () => {
    expect(faqPageSchema([]).mainEntity).toEqual([]);
  });

  it("wraps each answer in an Answer node", () => {
    const schema = faqPageSchema([{ q: "Q", a: "The answer." }]);
    const first = (schema.mainEntity as Array<Record<string, unknown>>)[0];
    expect((first.acceptedAnswer as Record<string, unknown>)["@type"]).toBe("Answer");
    expect((first.acceptedAnswer as Record<string, unknown>).text).toBe("The answer.");
  });
});

describe("placeSchema", () => {
  it("uses a center point and never claims a boundary", () => {
    const place = placeSchema({
      name: "West Asheville",
      description: "d",
      path: "/neighborhoods/west-asheville",
      zipCodes: ["28806"],
      latitude: 35.5766,
      longitude: -82.5955,
    });
    expect(place["@type"]).toBe("Place");
    expect(JSON.stringify(place)).not.toContain("polygon");
    expect(JSON.stringify(place)).not.toContain("aggregateRating");
  });

  it("joins ZIP codes into the postal address", () => {
    const place = placeSchema({
      name: "N",
      description: "d",
      path: "/n",
      zipCodes: ["28801", "28804"],
      latitude: 1,
      longitude: 2,
    });
    const addr = place.address as Record<string, unknown>;
    expect(addr.postalCode).toBe("28801, 28804");
  });
});

describe("articleSchema / guideSchema", () => {
  it("defaults dateModified to datePublished", () => {
    const a = articleSchema({
      headline: "H",
      description: "D",
      path: "/blog/x",
      datePublished: "2026-01-01",
    });
    expect(a.dateModified).toBe("2026-01-01");
  });

  it("marks guides free and scoped to the county", () => {
    const g = guideSchema({
      headline: "H",
      description: "D",
      path: "/guides/x",
      dateModified: "2026-12-01",
    });
    expect(g.isAccessibleForFree).toBe(true);
    expect(JSON.stringify(g)).toContain("Buncombe County");
  });

  it("carries the language through", () => {
    const g = guideSchema({
      headline: "H",
      description: "D",
      path: "/es/guides/x",
      dateModified: "2026-12-01",
      inLanguage: "es",
    });
    expect(g.inLanguage).toBe("es");
  });
});

describe("localBusinessSchema", () => {
  it("omits optional contact fields rather than emitting nulls", () => {
    const biz = localBusinessSchema({
      name: "N",
      description: "D",
      path: "/directory/agents/x",
      category: "agent",
      telephone: null,
      url: null,
    });
    expect(biz).not.toHaveProperty("telephone");
    expect(biz).not.toHaveProperty("sameAs");
  });

  it("includes contact details when provided", () => {
    const biz = localBusinessSchema({
      name: "N",
      description: "D",
      path: "/directory/agents/x",
      category: "agent",
      telephone: "828-555-0100",
      url: "https://example.com",
    });
    expect(biz.telephone).toBe("828-555-0100");
    expect(biz.sameAs).toEqual(["https://example.com"]);
  });
});

describe("itemListSchema", () => {
  it("reports the item count and positions from 1", () => {
    const list = itemListSchema({
      name: "Neighborhoods",
      items: [
        { name: "A", path: "/a" },
        { name: "B", path: "/b" },
      ],
    });
    expect(list.numberOfItems).toBe(2);
    const elements = list.itemListElement as Array<Record<string, unknown>>;
    expect(elements[0].position).toBe(1);
  });
});

describe("serviceSchema", () => {
  it("describes the lookup as free with a zero-price offer", () => {
    const svc = serviceSchema();
    expect(svc.isAccessibleForFree).toBe(true);
    const offer = svc.offers as Record<string, unknown>;
    expect(offer.price).toBe("0");
  });
});

describe("graph", () => {
  it("strips nested @context and emits a single @context at the top", () => {
    const doc = graph([organizationSchema(), websiteSchema()]);
    expect(doc["@context"]).toBe("https://schema.org");
    const nodes = doc["@graph"] as Array<Record<string, unknown>>;
    expect(nodes).toHaveLength(2);
    for (const node of nodes) {
      expect(node).not.toHaveProperty("@context");
    }
  });
});

describe("JSON safety", () => {
  it("never produces a literal closing script tag", () => {
    const payload = JSON.stringify(
      faqPageSchema([{ q: "</script><script>alert(1)</script>", a: "x" }])
    ).replace(/</g, "\\u003c");
    expect(payload).not.toContain("</script>");
  });
});
