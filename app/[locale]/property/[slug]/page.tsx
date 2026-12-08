import type { Metadata } from "next";
import { cache } from "react";
import { setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import ResultPanel, { type PanelSpec } from "@/components/ResultPanel";
import { geocodeAddress } from "@/lib/geocode";
import { runLookup, type LookupResult } from "@/lib/lookup";
import {
  propertyIndexability,
  propertyTitle,
} from "@/lib/property-page";
import {
  addressFromSlug,
  getProperty,
  PROPERTIES,
} from "@/lib/content/properties";
import {
  breadcrumbSchema,
  graph,
  webPageSchema,
} from "@/lib/schema";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import { socialMetadata } from "@/lib/seo";

/**
 * Indexable property page.
 *
 * The four panels are fetched and rendered on the server, so the data is in
 * the HTML rather than behind an XHR. Two constraints shape this file:
 *
 *  1. Never hammer the upstreams. The page is statically regenerated (ISR)
 *     rather than rendered per request.
 *  2. Never publish an empty page. `propertyIndexability()` decides index vs
 *     noindex from the live result; a page whose panels are unavailable is
 *     still rendered honestly, but it is not submitted to search engines.
 */
export const revalidate = 21600; // 6 hours
export const dynamicParams = true;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PROPERTIES.map((property) => ({ locale, slug: property.slug }))
  );
}

const SPECS: PanelSpec[] = [
  {
    key: "flood",
    eyebrow: "FLOOD",
    title: "Flood zone",
    detail: "FEMA National Flood Hazard Layer",
    accent: "contour",
    officialSourceUrl: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
  },
  {
    key: "str",
    eyebrow: "STR",
    title: "STR eligibility",
    detail: "Buncombe County zoning overlay",
    accent: "river",
    officialSourceUrl: "https://gis.buncombecounty.org",
  },
  {
    key: "recovery",
    eyebrow: "RECOVERY",
    title: "Helene recovery",
    detail: "Post-storm recovery context",
    accent: "clay",
    officialSourceUrl: "https://data.buncombenc.gov/",
  },
  {
    key: "schools",
    eyebrow: "SCHOOLS",
    title: "School assignment",
    detail: "Buncombe County school-district boundaries",
    accent: "river",
    officialSourceUrl: "https://gis.buncombenc.gov/schools/",
  },
];

/**
 * Resolve an address and run the lookup, tolerating any failure.
 *
 * Both steps can fail on their own; neither is allowed to throw out of the
 * page. A null result means the lookup never ran, which the gate treats as
 * "not indexable" and the renderer treats as an honest unavailable state.
 *
 * Wrapped in React's cache(): generateMetadata() and the page component both
 * need this, and without deduplication each request would run the lookup
 * twice. Those two passes can land differently — one seeing all four panels
 * resolve and emitting an indexable page while the other renders an
 * unavailable panel — which is precisely how an incomplete page could get
 * published. One resolution per request means the metadata and the body can
 * never disagree about what the gate decided.
 */
const loadProperty = cache(async (address: string) => {
  const geocode = await geocodeAddress(address);
  if (geocode.status !== "in-scope" || !geocode.latitude || !geocode.longitude) {
    return { geocode, result: null as LookupResult | null };
  }
  let result: LookupResult | null = null;
  try {
    result = await runLookup({
      latitude: geocode.latitude,
      longitude: geocode.longitude,
      zip: geocode.zip,
      city: geocode.city,
      address: geocode.matchedAddress,
    });
  } catch {
    result = null;
  }
  return { geocode, result };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const curated = getProperty(slug);
  const address = curated?.address ?? addressFromSlug(slug);

  const { geocode, result } = await loadProperty(address);
  const title = propertyTitle(geocode.matchedAddress ?? address);
  const description = geocode.matchedAddress
    ? `Public-record checks for ${geocode.matchedAddress}: FEMA flood zone, short-term rental eligibility, Hurricane Helene recovery context, and school assignment, with each source cited.`
    : `Public-record checks for ${address} in Buncombe County, NC.`;

  const { indexable } = propertyIndexability({
    geocodeStatus: geocode.status,
    result,
  });

  return {
    ...socialMetadata({
      title,
      description,
      path: `/property/${slug}`,
      locale,
    }),
    title,
    description,
    alternates: {
      canonical: canonicalPath(`/property/${slug}`, locale),
      languages: languageAlternates(`/property/${slug}`),
    },
    // The gate. An honest "unavailable" page stays reachable and shareable
    // but never enters the index.
    robots: indexable
      ? undefined
      : { index: false, follow: true },
  };
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const curated = getProperty(slug);
  const address = curated?.address ?? addressFromSlug(slug);
  const { geocode, result } = await loadProperty(address);

  const heading = geocode.matchedAddress ?? address;
  const { indexable, unavailablePanels } = propertyIndexability({
    geocodeStatus: geocode.status,
    result,
  });

  const isOutside = geocode.status === "outside";
  const isNoMatch = geocode.status === "no-match" || geocode.status === "error";

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Property", path: `/property/${slug}` },
          ]),
          webPageSchema({
            path: `/property/${slug}`,
            locale,
            name: heading,
            description: `Public-record flood, short-term rental, Helene recovery, and school-assignment data for ${heading} in Buncombe County, NC.`,
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <Link
          href="/lookup"
          className="font-mono text-[11px] text-river transition-colors hover:text-ink"
        >
          ← CHECK ANOTHER ADDRESS
        </Link>

        <p className="mt-6 font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          Buncombe County · public records
        </p>
        <h1 className="mt-2 max-w-3xl font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          {heading}
        </h1>

        {isOutside && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
            This address is outside Buncombe County, NC. The lookup covers
            Buncombe County only and does not have data for it.
          </p>
        )}

        {isNoMatch && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
            This address could not be matched to a Buncombe County record. The
            county files some addresses under a different street suffix or town
            name, so a real address can go unmatched. Verify directly with{" "}
            <a
              href="https://gis.buncombecounty.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-river underline decoration-river/30 underline-offset-2 hover:text-ink"
            >
              Buncombe County GIS
            </a>
            .
          </p>
        )}

        {geocode.status === "in-scope" && (
          <>
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
              {geocode.latitude?.toFixed(5)}, {geocode.longitude?.toFixed(5)}
              {geocode.zip ? ` · ZIP ${geocode.zip}` : ""} · CENSUS BUREAU
            </p>

            {!indexable && result && (
              <div className="mt-6 max-w-3xl rounded-xl border border-dashed border-line bg-surface p-4">
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                  Partial data
                </p>
                <p className="mt-1 text-sm leading-relaxed text-secondary">
                  {unavailablePanels.length} of {SPECS.length} data sources did
                  not respond when this page was last rebuilt. The affected
                  panels show official-source links instead of guessed data —
                  nothing here is fabricated. This page is excluded from search
                  results until every panel returns real data.
                </p>
              </div>
            )}

            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {SPECS.map((spec) => {
                const panel = result?.[spec.key];
                return (
                  <ResultPanel
                    key={spec.key}
                    spec={spec}
                    status={panel?.status ?? "unavailable"}
                    message={panel?.message}
                    sourceLabel={panel?.source?.label}
                    sourceUrl={panel?.source?.url}
                    lastUpdated={panel?.source?.lastUpdated}
                    disclaimer={panel?.disclaimer}
                  />
                );
              })}
            </div>

            <p className="mt-8 max-w-3xl text-xs leading-relaxed text-muted">
              AshevilleRE is an independent, unofficial tool that surfaces
              public records from FEMA, Buncombe County, the State of North
              Carolina, and the U.S. Census Bureau. Data is provided “as is”
              for informational purposes and may not reflect the most recent
              official determinations. Always verify with the cited official
              sources before making decisions about a property. Nothing here is
              legal, insurance, or financial advice.
            </p>
          </>
        )}
      </main>
    </>
  );
}
