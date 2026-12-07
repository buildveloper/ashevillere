import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/content/blog";
import { NEIGHBORHOODS } from "@/lib/content/neighborhoods";
import { GUIDES } from "@/lib/content/guides";

// Same canonical domain as robots.ts and layout.tsx metadataBase. Next's
// MetadataRoute.Sitemap requires absolute URLs — relative paths would render
// a broken sitemap.xml.
const SITE_URL = "https://ashevillere.com";

const LOCALES = ["en", "es"] as const;
const DEFAULT_LOCALE = "en";

/** Build the hreflang map for a path that exists in both locales. */
function languages(path: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const locale of LOCALES) {
    map[locale] =
      locale === DEFAULT_LOCALE ? `${SITE_URL}${path}` : `${SITE_URL}/es${path}`;
  }
  map["x-default"] = `${SITE_URL}${path}`;
  return map;
}

/**
 * Sitemap.
 *
 * `lastmod` uses today's date on every active page — the site's content is
 * reviewed continuously and the data panels refresh on request, so a stale
 * hardcoded date would understate freshness. Admins, auth, and the affiliate
 * redirect are excluded; they are disallowed in robots.ts as well.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const entry = (
    path: string,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number
  ): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
    alternates: { languages: languages(path) },
  });

  const staticRoutes: MetadataRoute.Sitemap = [
    entry("/", "weekly", 1.0),
    entry("/lookup", "weekly", 0.95),
    entry("/neighborhoods", "weekly", 0.9),
    entry("/guides", "weekly", 0.9),
    entry("/directory", "weekly", 0.85),
    entry("/blog", "weekly", 0.8),
    entry("/methodology", "monthly", 0.7),
    entry("/about", "monthly", 0.6),
    entry("/contact", "monthly", 0.5),
    entry("/partnership", "monthly", 0.5),
    entry("/privacy", "yearly", 0.3),
    entry("/terms", "yearly", 0.3),
  ];

  const neighborhoodRoutes: MetadataRoute.Sitemap = NEIGHBORHOODS.map((n) =>
    entry(`/neighborhoods/${n.slug}`, "monthly", 0.8)
  );

  const guideRoutes: MetadataRoute.Sitemap = GUIDES.map((g) =>
    entry(`/guides/${g.slug}`, "monthly", 0.85)
  );

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((p) =>
    entry(`/blog/${p.slug}`, "monthly", 0.7)
  );

  // Directory categories only. Individual provider profiles are operational
  // data the owner edits, so they are intentionally left out of the sitemap.
  const directoryRoutes: MetadataRoute.Sitemap = [
    "agent",
    "inspector",
    "insurer",
    "lender",
    "attorney",
    "title",
    "mover",
    "contractor",
  ].map((category) => entry(`/directory/${category}`, "weekly", 0.7));

  return [
    ...staticRoutes,
    ...neighborhoodRoutes,
    ...guideRoutes,
    ...blogRoutes,
    ...directoryRoutes,
  ];
}
