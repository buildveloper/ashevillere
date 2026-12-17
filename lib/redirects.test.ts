import { describe, expect, it } from "vitest";
import { BLOG_POSTS } from "./content/blog";
import { GUIDES } from "./content/guides";
import { NEIGHBORHOODS } from "./content/neighborhoods";
import {
  LEGACY_REDIRECTS,
  RETIRED_PRO_DESTINATION,
  buildRedirects,
} from "./redirects";

const LOCALES = ["en", "es"] as const;
const DEFAULT_LOCALE = "en";

const STATIC_ROUTES = new Set([
  "/",
  "/lookup",
  "/neighborhoods",
  "/guides",
  "/directory",
  "/blog",
  "/methodology",
  "/about",
  "/contact",
  "/partnership",
  "/privacy",
  "/terms",
]);

const EXISTING_ROUTES = new Set([
  ...STATIC_ROUTES,
  ...GUIDES.map((guide) => `/guides/${guide.slug}`),
  ...BLOG_POSTS.map((post) => `/blog/${post.slug}`),
  ...NEIGHBORHOODS.map((neighborhood) => `/neighborhoods/${neighborhood.slug}`),
]);

const rules = buildRedirects(LOCALES, DEFAULT_LOCALE);

function findRule(source: string) {
  return rules.find((rule) => rule.source === source);
}

function localize(path: string, locale: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

describe("buildRedirects", () => {
  it("keeps the www → apex host redirect first", () => {
    expect(rules[0]).toEqual({
      source: "/:path*",
      has: [{ type: "host", value: "www.ashevillere.com" }],
      destination: "https://ashevillere.com/:path*",
      permanent: true,
    });
  });

  it("covers every Pro subpath for every locale in one hop", () => {
    for (const locale of LOCALES) {
      const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
      const destination = `${prefix}${RETIRED_PRO_DESTINATION}`;

      expect(findRule(`${prefix}/pro`)).toEqual({
        source: `${prefix}/pro`,
        destination,
        permanent: true,
      });
      expect(findRule(`${prefix}/pro/:path*`)).toEqual({
        source: `${prefix}/pro/:path*`,
        destination,
        permanent: true,
      });
    }
  });

  it("redirects every legacy URL to a live page in the same locale", () => {
    for (const legacy of LEGACY_REDIRECTS) {
      expect(EXISTING_ROUTES.has(legacy.to), legacy.to).toBe(true);

      for (const locale of LOCALES) {
        const source = localize(legacy.from, locale);
        const destination = localize(legacy.to, locale);
        expect(findRule(source), source).toEqual({
          source,
          destination,
          permanent: true,
        });
      }
    }
  });

  it("has no duplicate sources and no self-redirects", () => {
    const keys = rules.map(
      (rule) => `${rule.has?.[0]?.value ?? "*"} ${rule.source}`
    );
    expect(new Set(keys).size).toBe(keys.length);
    for (const rule of rules) {
      expect(rule.source).not.toBe(rule.destination);
    }
  });

  it("never points a redirect at another redirect source", () => {
    const sources = new Set(rules.map((rule) => rule.source));
    for (const rule of rules) {
      if (rule.source === "/:path*") continue;
      expect(
        sources.has(rule.destination),
        `${rule.source} → ${rule.destination}`
      ).toBe(false);
    }
  });

  it("does not redirect pre-rebuild URLs that have no genuine replacement", () => {
    const sources = new Set(LEGACY_REDIRECTS.map((entry) => entry.from));
    for (const dead of [
      "/homes-for-sale",
      "/resources",
      "/talk-to-ai",
      "/tools",
      "/affiliate-disclosure",
      "/blog/asheville-spring-home-buying-tips",
      "/neighborhoods/biltmore-forest",
      "/neighborhoods/south-asheville",
    ]) {
      expect(sources.has(dead), dead).toBe(false);
    }
  });
});
