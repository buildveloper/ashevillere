import type { MetadataRoute } from "next";

/**
 * robots.txt
 *
 * Admin, auth, and the affiliate redirect are disallowed. The affiliate
 * redirect matters specifically: it is a 302 to a third party and has no
 * content of its own, so crawling it only wastes budget.
 *
 * The AI crawlers are explicitly allowed. This site's whole proposition is
 * sourced, checkable public-record information — being cited by an answer
 * engine is distribution, not a threat.
 */
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/login", "/admin", "/api/", "/go/", "/newsletter/"];

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: "Googlebot", allow: "/", disallow },
      { userAgent: "Bingbot", allow: "/", disallow },
      { userAgent: "GPTBot", allow: "/", disallow },
      { userAgent: "ClaudeBot", allow: "/", disallow },
      { userAgent: "Google-Extended", allow: "/", disallow },
      { userAgent: "PerplexityBot", allow: "/", disallow },
    ],
    sitemap: "https://ashevillere.com/sitemap.xml",
    host: "https://ashevillere.com",
  };
}
