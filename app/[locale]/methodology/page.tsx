import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import SourceCitationCard from "@/components/SourceCitationCard";
import { DATA_SOURCES } from "@/lib/sources";
import {
  breadcrumbSchema,
  datasetSchema,
  graph,
  organizationSchema,
} from "@/lib/schema";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import { socialMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    ...socialMetadata({
      title: "Methodology and data sources",
      description: "Every dataset behind the AshevilleRE address lookup, how each classification is made, what the tool refuses to guess, and the privacy model for lookup data.",
      path: "/methodology",
      locale,
    }),
    title: "Methodology and data sources",
    description:
      "Every dataset behind the AshevilleRE address lookup, how each classification is made, what the tool refuses to guess, and the privacy model for lookup data.",
    alternates: {
      canonical: canonicalPath("/methodology", locale),
      languages: languageAlternates("/methodology"),
    },
  };
}

const LOGIC = [
  {
    n: "01",
    title: "Scope is a point-in-polygon test, not a ZIP guess",
    body: "The geocoder returns coordinates, and those coordinates are tested against Buncombe County's GIS boundary. If the point falls outside the boundary, the address is out of scope even if its ZIP looks local. When the boundary service itself is unreachable, the tool falls back to a ZIP allowlist and says that it did.",
  },
  {
    n: "02",
    title: "Flood comes from two independent sources",
    body: "FEMA's National Flood Hazard Layer is queried first, then Buncombe County's effective DFIRM and NC FRIS layers. When they disagree, the panel reports both rather than picking one silently. LOMA/LOMR records are checked separately, and a failure of that check is reported as unknown rather than as 'none on file'.",
  },
  {
    n: "03",
    title: "Short-term rental rules follow jurisdiction",
    body: "The jurisdiction is resolved first — Asheville city limits, unincorporated county, or one of the incorporated towns — because the rules differ sharply between them. The zoning district is then read from the corresponding county layer, and the rule set is applied to that district. HOA covenants are outside the data entirely, and the panel says so.",
  },
  {
    n: "04",
    title: "Recovery is matched by address, never by nearest parcel",
    body: "The recovery panel resolves a parcel from the county's address table and checks it against the county's published Helene damage dataset. A street-centerline coordinate is not reliably inside a parcel polygon, so matching a nearby parcel would risk reporting a neighbor's damage. When the address cannot be resolved, the panel reports the gap instead.",
  },
  {
    n: "05",
    title: "An unavailable source is never a result",
    body: "If a fetch fails, times out, or returns an ArcGIS error envelope, the panel returns 'unavailable' and links to the official source. It does not substitute a default, an estimate, or a previous value. The distinction between 'no records' and 'could not check' is the core of the tool, and the tests exist to keep it that way.",
  },
];

export default async function MethodologyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Methodology", path: "/methodology" },
          ]),
          organizationSchema(),
          // One Dataset per source actually listed below — the most literal
          // answer to "what data backs this?", and the schema type answer
          // engines and dataset search consume.
          ...[
            {
              name: "FEMA National Flood Hazard Layer",
              description:
                "Effective FEMA flood hazard zones for a point, with zone code and Special Flood Hazard Area status.",
              url: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
              creator: "Federal Emergency Management Agency",
              lastUpdated: "Current effective FIRMs",
              variables: ["Flood zone code", "Special Flood Hazard Area"],
            },
            {
              name: "Buncombe County GIS",
              description:
                "County parcel, zoning, DFIRM/FRIS flood layer, and Accela address and Helene damage records.",
              url: "https://gis.buncombecounty.org",
              creator: "Buncombe County, NC",
              lastUpdated: "County-maintained",
              variables: [
                "Zoning district",
                "Jurisdiction",
                "Parcel number",
                "Helene damage record",
              ],
            },
            {
              name: "U.S. Census Bureau Geocoder",
              description:
                "Address-to-coordinate resolution used to place a lookup point before any panel queries.",
              url: "https://geocoding.geo.census.gov",
              creator: "U.S. Census Bureau",
              lastUpdated: "Continuously updated",
              variables: ["Address coordinates", "ZIP code"],
            },
            {
              name: "Buncombe County school district boundaries",
              description:
                "County school-district polygons carrying elementary, intermediate, middle, and high attendance assignments.",
              url: "https://gis.ashevillenc.gov/server/rest/services/Boundaries/BuncombeCountySchoolDistricts/FeatureServer/8",
              creator: "Buncombe County via City of Asheville GIS",
              lastUpdated: "City-maintained mirror",
              variables: [
                "Elementary attendance zone",
                "Middle attendance zone",
                "High attendance zone",
              ],
            },
          ].map((source) => datasetSchema(source)),
        ])}
      />
      <main className="mx-auto w-full max-w-4xl px-6 pb-24 pt-32">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          Methodology
        </p>
        <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          Where the answers come from.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
          The entire value of this tool is that you can check it. Every dataset
          is listed here with its role, and every panel on the site repeats its
          own source and last-updated line.
        </p>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-medium text-ink">Datasets</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {DATA_SOURCES.map((s) => (
              <SourceCitationCard key={s.name} source={s} />
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-medium text-ink">
            How each classification is made
          </h2>
          <div className="mt-5 space-y-6">
            {LOGIC.map((item) => (
              <div key={item.n} className="border-l-2 border-contour/30 pl-5">
                <p className="font-mono text-xs text-contour">{item.n}</p>
                <h3 className="mt-1 font-display text-lg font-medium text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-ink">
            Privacy of lookup data
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary">
            A completed lookup records only non-identifying aggregate data: the
            ZIP area, a timestamp, which panels returned a real result, and the
            flood-zone or jurisdiction category when relevant. No street
            address, no coordinates, no IP address, and no identity is stored
            with a lookup.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-secondary">
            A lead form is different — it stores the contact details you choose
            to submit, the page you submitted from, and a salted one-way hash of
            your IP address for abuse triage. The raw IP is never stored. See
            the <Link href="/privacy" className="text-river underline decoration-river/30 underline-offset-2 hover:text-ink">privacy policy</Link>.
          </p>
        </section>

        <section className="mt-8 rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-ink">Disclaimers</h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary">
            Flood zones, short-term rental rules, and recovery programs change.
            The site is informational and is not a substitute for an official
            flood determination, an elevation certificate, an insurance
            assessment, or a licensed professional&apos;s advice.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-secondary">
            AshevilleRE is not a real estate brokerage. It does not list
            properties, represent buyers or sellers, or negotiate transactions.
            Nothing on this site is legal, insurance, tax, or financial advice.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-secondary">
            Some outbound links are affiliate links, and some directory
            placements are paid. Both are labeled where they appear. Placement
            fees are flat and are never tied to a lead, a referral, or a
            transaction.
          </p>
        </section>
      </main>
    </>
  );
}
