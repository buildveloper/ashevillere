import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/content/blog";
import { NEIGHBORHOODS } from "@/lib/content/neighborhoods";
import { GUIDES } from "@/lib/content/guides";
import { PROPERTIES } from "@/lib/content/properties";
import { routing } from "@/i18n/routing";
import { canonicalPath, languageAlternates } from "@/lib/utils";

// Same canonical domain as robots.ts and layout.tsx metadataBase. Next's
// MetadataRoute.Sitemap requires absolute URLs — relative paths would render
// a broken sitemap.xml.
const SITE_URL = "https://ashevillere.com";

/**
 * Sitemap.
 *
 * Every path is emitted once per locale as its own `<url>` entry, with the
 * full hreflang set attached. Localized pages previously appeared only as
 * `<alternate>` targets under the English row, so the /es tree was never
 * submitted as first-class URLs.
 *
 * `lastmod` uses today's date on every active page — the site's content is
 * reviewed continuously and the data panels refresh on request, so a stale
 * hardcoded date would understate freshness. Admins, auth, and the affiliate
 * redirect are excluded; they are disallowed in robots.ts as well.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  /**
   * A path plus every localized variant, each as its own entry. Alternates are
   * keyed on the unprefixed path so both variants declare the same set.
   *
   * hreflang `href` values must be absolute URLs — the sitemap protocol
   * requires it, and relative values are silently ignored by crawlers.
   */
  const localized = (
    path: string,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number
  ): MetadataRoute.Sitemap => {
    const alternates = languageAlternates(path);
    const absoluteAlternates: Record<string, string> = {};
    for (const [key, value] of Object.entries(alternates)) {
      absoluteAlternates[key] = `${SITE_URL}${value}`;
    }
    return routing.locales.map((locale) => ({
      url: `${SITE_URL}${canonicalPath(path, locale)}`,
      lastModified: now,
      changeFrequency,
      // Rounded: subtracting 0.05 from a decimal literal yields float noise
      // like 0.8999999999999999 in the emitted XML.
      priority:
        locale === routing.defaultLocale
          ? priority
          : Math.round((priority - 0.05) * 100) / 100,
      alternates: { languages: absoluteAlternates },
    }));
  };

  const flatten = (
    entries: MetadataRoute.Sitemap[]
  ): MetadataRoute.Sitemap => entries.flat();

  const staticRoutes = flatten([
    localized("/", "weekly", 1.0),
    localized("/lookup", "weekly", 0.95),
    localized("/neighborhoods", "weekly", 0.9),
    localized("/guides", "weekly", 0.9),
    localized("/directory", "weekly", 0.85),
    localized("/blog", "weekly", 0.8),
    localized("/methodology", "monthly", 0.7),
    localized("/about", "monthly", 0.6),
    localized("/contact", "monthly", 0.5),
    localized("/partnership", "monthly", 0.5),
    localized("/privacy", "yearly", 0.3),
    localized("/terms", "yearly", 0.3),
  ]);

  const neighborhoodRoutes = flatten(
    NEIGHBORHOODS.map((n) =>
      localized(`/neighborhoods/${n.slug}`, "monthly", 0.8)
    )
  );

  const guideRoutes = flatten(
    GUIDES.map((g) => localized(`/guides/${g.slug}`, "monthly", 0.85))
  );

  const blogRoutes = flatten(
    BLOG_POSTS.map((p) => localized(`/blog/${p.slug}`, "monthly", 0.7))
  );

  // Directory categories only. Individual provider profiles are operational
  // data the owner edits, so they are intentionally left out of the sitemap.
  const directoryRoutes = flatten(
    [
      "agent",
      "inspector",
      "insurer",
      "lender",
      "attorney",
      "title",
      "mover",
      "contractor",
    ].map((category) => localized(`/directory/${category}`, "weekly", 0.7))
  );

  // Curated property pages only. The page-level indexability gate (live data
  // for all four panels) is separate and stricter — a page in this list that
  // fails the gate renders itself as noindex, so listing it here can never
  // publish an empty page. The list ships empty until addresses are verified
  // against county records (see docs/OPERATIONS.md).
  const propertyRoutes = flatten(
    PROPERTIES.map((property) => localized(`/property/${property.slug}`, "weekly", 0.75))
  );

  return [
    ...staticRoutes,
    ...neighborhoodRoutes,
    ...guideRoutes,
    ...blogRoutes,
    ...directoryRoutes,
    ...propertyRoutes,
  ];
}
