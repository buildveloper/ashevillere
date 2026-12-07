import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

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
      // The Pro subscription was retired. These paths were live and may be
      // bookmarked or indexed, so they redirect rather than 404. 308 (not 302)
      // because the removal is permanent and the destination is stable.
      {
        source: "/pro",
        destination: "/methodology",
        permanent: true,
      },
      {
        source: "/pro/dashboard",
        destination: "/methodology",
        permanent: true,
      },
      // Same reason, for the localized variants.
      {
        source: "/es/pro",
        destination: "/es/methodology",
        permanent: true,
      },
      {
        source: "/es/pro/dashboard",
        destination: "/es/methodology",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
