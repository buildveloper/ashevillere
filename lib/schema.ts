/**
 * schema.org JSON-LD builders.
 *
 * Two rules:
 *   1. Only describe what is actually on the page. Marking up an FAQ that is
 *      not visible, or claiming an aggregateRating nobody collected, is a
 *      structured-data violation rather than a growth tactic.
 *   2. Every @id is an absolute URL on the canonical domain, so the graph can
 *      be cross-referenced by search engines and answer engines.
 */

import { routing } from "../i18n/routing";

const SITE = "https://ashevillere.com";

export const SITE_URL = SITE;

/** Every locale the site publishes, shared with the routing config. */
const SITE_LANGUAGES: readonly string[] = routing.locales;

export interface JsonLdNode {
  "@context"?: string;
  "@type"?: string | string[];
  [key: string]: unknown;
}

export interface BreadcrumbEntry {
  name: string;
  /** Absolute path beginning with "/", or a full URL. */
  path: string;
}

function absolute(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE}${path.startsWith("/") ? path : `/${path}`}`;
}

/* ------------------------------------------------------------------ */
/* Site-wide                                                           */
/* ------------------------------------------------------------------ */

export function organizationSchema(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE}/#organization`,
    name: "AshevilleRE",
    url: SITE,
    description:
      "An independent property-information site for Buncombe County, NC. Free public-data address lookup for flood zones, short-term rental eligibility, Helene recovery context, and school assignment.",
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Buncombe County, North Carolina",
    },
    knowsAbout: [
      "FEMA flood zones",
      "Buncombe County short-term rental rules",
      "Hurricane Helene recovery",
      "Buncombe County property records",
    ],
    // Explicit, machine-readable statement of what this site is not.
    disclaimer: {
      "@type": "CreativeWork",
      text: "AshevilleRE is not a real estate brokerage and does not list, sell, or negotiate property.",
    },
  };
}

export function websiteSchema(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE}/#website`,
    url: SITE,
    name: "AshevilleRE",
    publisher: { "@id": `${SITE}/#organization` },
    inLanguage: SITE_LANGUAGES,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE}/lookup?address={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export function breadcrumbSchema(entries: BreadcrumbEntry[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: entry.name,
      item: absolute(entry.path),
    })),
  };
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

/**
 * FAQPage markup. The caller must pass exactly the questions rendered on the
 * page — the acceptance tests assert the visible and marked-up sets match.
 */
export function faqPageSchema(faqs: Array<{ q: string; a: string }>): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Editorial                                                           */
/* ------------------------------------------------------------------ */

export function articleSchema(input: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
  inLanguage?: string;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: absolute(input.path),
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    inLanguage: input.inLanguage ?? "en",
    author: { "@id": `${SITE}/#organization` },
    publisher: { "@id": `${SITE}/#organization` },
    isAccessibleForFree: true,
  };
}

/** A guide, presented as a plain editorial explainer rather than news. */
export function guideSchema(input: {
  headline: string;
  description: string;
  path: string;
  /** ISO date, or null when no cited source carries a real date. */
  dateModified: string | null;
  inLanguage?: string;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: absolute(input.path),
    // Omitted rather than defaulted to the build time: a date that changes on
    // every deploy regardless of content is a false freshness signal.
    ...(input.dateModified
      ? {
          datePublished: input.dateModified,
          dateModified: input.dateModified,
        }
      : {}),
    inLanguage: input.inLanguage ?? "en",
    author: { "@id": `${SITE}/#organization` },
    publisher: { "@id": `${SITE}/#organization` },
    isAccessibleForFree: true,
    about: {
      "@type": "AdministrativeArea",
      name: "Buncombe County, North Carolina",
    },
  };
}

/* ------------------------------------------------------------------ */
/* Place                                                               */
/* ------------------------------------------------------------------ */

/**
 * Neighborhood markup.
 *
 * Note what is absent: no boundary polygon and no aggregateRating. Buncombe
 * County has no canonical neighborhood polygons and this site collects no
 * ratings, so claiming either would be fabrication. A Place with a name, a
 * description, and a contained-in relationship is accurate.
 */
export function placeSchema(input: {
  name: string;
  description: string;
  path: string;
  zipCodes: string[];
  latitude: number;
  longitude: number;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": absolute(input.path),
    name: input.name,
    description: input.description,
    url: absolute(input.path),
    address: {
      "@type": "PostalAddress",
      addressLocality: input.name,
      addressRegion: "NC",
      postalCode: input.zipCodes.join(", "),
      addressCountry: "US",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: input.latitude,
      longitude: input.longitude,
    },
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: "Buncombe County, North Carolina",
    },
  };
}

/* ------------------------------------------------------------------ */
/* Directory                                                           */
/* ------------------------------------------------------------------ */

export function localBusinessSchema(input: {
  name: string;
  description: string;
  path: string;
  category: string;
  telephone?: string | null;
  url?: string | null;
}): JsonLdNode {
  // A real estate agent is a distinct schema.org type from a generic
  // LocalBusiness; claiming the vague type loses the industry signal.
  const type = input.category === "agent" ? "RealEstateAgent" : "LocalBusiness";
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": absolute(input.path),
    name: input.name,
    description: input.description,
    url: absolute(input.path),
    ...(input.telephone ? { telephone: input.telephone } : {}),
    ...(input.url ? { sameAs: [input.url] } : {}),
    address: {
      "@type": "PostalAddress",
      addressRegion: "NC",
      addressCountry: "US",
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Buncombe County, North Carolina",
    },
    parentOrganization: { "@id": `${SITE}/#organization` },
  };
}

/* ------------------------------------------------------------------ */
/* Web page                                                            */
/* ------------------------------------------------------------------ */

/**
 * A WebPage node for a single route.
 *
 * Carries the two things the site-wide graph cannot express per page: which
 * URL this specific document is, and what language it is written in. On a
 * bilingual site, `inLanguage` is how a crawler distinguishes /es/x from /x
 * without inferring it from the visible copy.
 */
export function webPageSchema(input: {
  path: string;
  locale: string;
  name: string;
  description: string;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": absolute(input.path),
    url: absolute(input.path),
    name: input.name,
    description: input.description,
    inLanguage: input.locale,
    isPartOf: { "@id": `${SITE}/#website` },
    publisher: { "@id": `${SITE}/#organization` },
  };
}

/* ------------------------------------------------------------------ */
/* Datasets (the public records the lookup reads)                      */
/* ------------------------------------------------------------------ */

/**
 * Dataset markup for one public record source.
 *
 * This is the most literal possible answer to "what data powers this?", and
 * it is exactly the shape answer engines and dataset search consume. Only
 * describe sources the methodology page actually lists, and keep
 * `isAccessibleForFree` true — every one of them is, which is the site's
 * whole premise.
 */
export function datasetSchema(input: {
  name: string;
  description: string;
  url: string;
  creator: string;
  /** Human-readable freshness note, matching the visible citation. */
  lastUpdated: string;
  /** What the dataset is measured over, e.g. "Flood zone designation". */
  variables: string[];
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: input.name,
    description: input.description,
    url: input.url,
    creator: {
      "@type": "Organization",
      name: input.creator,
    },
    isAccessibleForFree: true,
    spatialCoverage: {
      "@type": "AdministrativeArea",
      name: "Buncombe County, North Carolina",
    },
    variableMeasured: input.variables,
    // A prose freshness note, not a fake ISO date: these sources publish
    // their own cadence ("Continuously updated", "County-maintained").
    ...(input.lastUpdated ? { version: input.lastUpdated } : {}),
    isPartOf: { "@id": `${SITE}/#website` },
  };
}

export function itemListSchema(input: {
  name: string;
  items: Array<{ name: string; path: string }>;
}): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: input.name,
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absolute(item.path),
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Service (the free lookup)                                           */
/* ------------------------------------------------------------------ */

export function serviceSchema(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Buncombe County address lookup",
    description:
      "Free public-data lookup returning FEMA flood zone, short-term rental eligibility, Hurricane Helene recovery context, and school assignment for any address in Buncombe County, NC.",
    url: `${SITE}/lookup`,
    provider: { "@id": `${SITE}/#organization` },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Buncombe County, North Carolina",
    },
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

/** Combine several nodes into one @graph document. */
export function graph(nodes: JsonLdNode[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@graph": nodes.map((node) => {
      // Drop the per-node @context: a @graph document declares it once.
      const { "@context": _context, ...rest } = node;
      void _context;
      return rest;
    }),
  };
}
