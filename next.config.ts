import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { routing } from "./i18n/routing";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/**
 * The Pro subscription was retired. These paths were live and may be
 * bookmarked or indexed, so they redirect rather than 404. 308 (not 302)
 * because the removal is permanent and the destination is stable.
 */
const RETIRED_PATHS = ["/pro", "/pro/dashboard"];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Canonical host is the apex (https://ashevillere.com) — every www
      // request 308s to it so there's never duplicate live content (matching
      // the http→https upgrade Vercel already performs).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.ashevillere.com" }],
        destination: "https://ashevillere.com/:path*",
        permanent: true,
      },
      // Retired Pro paths, generated per locale from routing.locales so a new
      // locale cannot leave an indexed legacy URL un-redirected.
      ...routing.locales.flatMap((locale) =>
        RETIRED_PATHS.map((path) => {
          const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
          return {
            source: `${prefix}${path}`,
            destination: `${prefix}/methodology`,
            permanent: true,
          };
        })
      ),
    ];
  },
};

export default withNextIntl(nextConfig);

