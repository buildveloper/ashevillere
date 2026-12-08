import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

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
  // Auth-gated and contentless surfaces, listed for every locale so a new
  // locale cannot expose a crawlable /xx/admin or /xx/login.
  const PRIVATE_PATHS = ["/login", "/admin", "/api/", "/go/", "/newsletter/"];
  const disallow = routing.locales.flatMap((locale) =>
    PRIVATE_PATHS.map((path) =>
      locale === routing.defaultLocale ? path : `/${locale}${path}`
    )
  );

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
