import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { routing } from "./i18n/routing";
import { buildRedirects } from "./lib/redirects";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  async redirects() {
    // Every rule lives in lib/redirects.ts so the map is unit-testable and
    // cannot drift from the pages it points at.
    return buildRedirects(routing.locales, routing.defaultLocale);
  },
};

export default withNextIntl(nextConfig);

