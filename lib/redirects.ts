/**
 * Every redirect the site owns, in one testable place.
 *
 * Two rules shape this table:
 *
 *  1. Every source points at a final page in one hop. Redirect chains are how
 *     Search Console ends up reporting "Redirect error", so a legacy URL must
 *     never target another redirecting URL.
 *  2. Only real replacements are listed. A removed page with no successor is
 *     left to 404; redirecting it to an unrelated page presents a soft 404.
 */

export interface RedirectRule {
  source: string;
  destination: string;
  permanent: boolean;
  has?: { type: "host"; value: string }[];
}

export interface LegacyRedirect {
  /** Unprefixed old path, e.g. "/blog/best-neighborhoods-for-families-2026". */
  from: string;
  /** Unprefixed current path that returns 200, e.g. "/guides/best-neighborhoods-families". */
  to: string;
}

/** Retired Pro tier. Every subpath of /pro belongs to the old paid product. */
export const RETIRED_PRO_SOURCE = "/pro";
export const RETIRED_PRO_DESTINATION = "/methodology";

/**
 * Pre-rebuild URLs Google still knows about, mapped only where the current
 * site has a genuine replacement for the same topic. Order is irrelevant;
 * matching is by unique source.
 */
export const LEGACY_REDIRECTS: readonly LegacyRedirect[] = [
  {
    from: "/blog/best-neighborhoods-for-families-2026",
    to: "/guides/best-neighborhoods-families",
  },
  {
    from: "/blog/new-short-term-rental-rules-explained",
    to: "/guides/str-rules-city-vs-county",
  },
  {
    from: "/blog/relocating-to-asheville-complete-checklist",
    to: "/guides/moving-to-asheville",
  },
  {
    from: "/blog/asheville-market-report-q2-2026",
    to: "/guides/asheville-market-overview",
  },
  {
    from: "/blog/hidden-gems-river-arts-district",
    to: "/neighborhoods/river-arts-district",
  },
  {
    from: "/blog/asheville-real-estate-investing-guide",
    to: "/guides/best-neighborhoods-investors",
  },
  {
    from: "/blog/post-helene-recovery-market-impact",
    to: "/guides/buying-after-helene",
  },
  {
    from: "/neighborhoods/downtown",
    to: "/neighborhoods/downtown-asheville",
  },
  {
    from: "/neighborhoods/river-arts",
    to: "/neighborhoods/river-arts-district",
  },
  {
    from: "/str-insights",
    to: "/guides/str-rules-city-vs-county",
  },
  {
    from: "/market-reports",
    to: "/guides/asheville-market-overview",
  },
  {
    from: "/submit-listing",
    to: "/partnership",
  },
];

/** Prefix an unprefixed path for a locale, matching `localePrefix: "as-needed"`. */
function localizePath(
  path: string,
  locale: string,
  defaultLocale: string
): string {
  if (locale === defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * Build the `redirects()` return value for next.config.ts.
 *
 * The www → apex host rule stays first and is unchanged. Specific paths then
 * follow, generated for every locale from `routing.locales` so adding a locale
 * cannot leave a retired URL un-redirected.
 */
export function buildRedirects(
  locales: readonly string[],
  defaultLocale: string
): RedirectRule[] {
  const rules: RedirectRule[] = [
    {
      source: "/:path*",
      has: [{ type: "host", value: "www.ashevillere.com" }],
      destination: "https://ashevillere.com/:path*",
      permanent: true,
    },
  ];

  for (const locale of locales) {
    const prefix = locale === defaultLocale ? "" : `/${locale}`;
    const proDestination = `${prefix}${RETIRED_PRO_DESTINATION}`;

    rules.push(
      // The bare rule is kept ahead of the wildcard so /pro itself never
      // depends on how Next treats `:path*` matching zero segments.
      {
        source: `${prefix}${RETIRED_PRO_SOURCE}`,
        destination: proDestination,
        permanent: true,
      },
      {
        source: `${prefix}${RETIRED_PRO_SOURCE}/:path*`,
        destination: proDestination,
        permanent: true,
      }
    );

    for (const legacy of LEGACY_REDIRECTS) {
      rules.push({
        source: localizePath(legacy.from, locale, defaultLocale),
        destination: localizePath(legacy.to, locale, defaultLocale),
        permanent: true,
      });
    }
  }

  return rules;
}
