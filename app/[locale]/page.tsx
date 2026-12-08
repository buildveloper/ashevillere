import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import ContourBackground from "@/components/ContourBackground";
import HeroClient from "@/components/HeroClient";
import SearchShell from "@/components/SearchShell";
import Reveal from "@/components/Reveal";
import JsonLd from "@/components/seo/JsonLd";
import AffiliateBlock from "@/components/monetization/AffiliateBlock";
import LeadForm from "@/components/LeadForm";
import { DataTable } from "@/components/ui/primitives";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { NEIGHBORHOODS, REGION_LABELS } from "@/lib/content/neighborhoods";
import { GUIDES } from "@/lib/content/guides";
import { faqsFor } from "@/lib/content/faqs";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import {
  faqPageSchema,
  graph,
  organizationSchema,
  serviceSchema,
  websiteSchema,
} from "@/lib/schema";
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
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    ...socialMetadata({
      title: `${t("siteName")} — ${t("tagline")}`,
      description: t("defaultDescription"),
      path: "/",
      locale,
    }),
    // `absolute` bypasses the layout's "%s — AshevilleRE" template;
    // without it the <title> renders the brand twice.
    title: { absolute: `${t("siteName")} — ${t("tagline")}` },
    description: t("defaultDescription"),
    alternates: {
      canonical: canonicalPath("/", locale),
      languages: languageAlternates("/"),
    },
  };
}

/**
 * Homepage.
 *
 * The hero is a server component: its H1 ships in the HTML and is the LCP
 * element. Only the search box and results are a client island behind
 * Suspense. Do not move the H1 into a client component or gate it behind an
 * animation — that silently makes it a post-hydration paint.
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tLookup = await getTranslations("lookup");
  const faqs = faqsFor("home");

  // A representative slice for the homepage index — the full list lives on
  // /neighborhoods.
  const featuredNeighborhoods = NEIGHBORHOODS.filter((n) =>
    [
      "downtown-asheville",
      "west-asheville",
      "montford",
      "black-mountain",
      "swannanoa",
      "weaverville",
    ].includes(n.slug)
  );
  const topGuides = GUIDES.filter((g) =>
    [
      "flood-zones-and-insurance",
      "str-rules-city-vs-county",
      "asheville-market-overview",
    ].includes(g.slug)
  );

  return (
    <>
      <JsonLd
        data={graph([organizationSchema(), websiteSchema(), serviceSchema(), faqPageSchema(faqs)])}
      />
      <main>
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-6 pb-24 pt-28">
          <ContourBackground />
          <div className="relative z-10 mx-auto w-full max-w-6xl">
            <div className="flex max-w-3xl flex-col gap-6">
              <p
                data-hero-fade
                className="font-mono text-xs uppercase tracking-[0.22em] text-secondary opacity-0"
              >
                {t("eyebrow")}
              </p>
              <h1 className="font-display text-5xl font-medium leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
                {t("h1Lead")} <span className="text-contour">{t("h1Accent")}</span>
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-secondary">
                {t("subhead")}
              </p>

              <Suspense
                fallback={
                  <div id="lookup" className="opacity-0">
                    <SearchShell />
                  </div>
                }
              >
                <HeroClient />
              </Suspense>
            </div>
          </div>
        </section>

        {/* ── Three checks ─────────────────────────────────────────── */}
        <section className="mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
          <Reveal>
            <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
              What you get
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
              {t("pillarsHeading")}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary">
              {t("pillarsSubhead")}
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["flood", "text-contour"],
                ["str", "text-river"],
                ["recovery", "text-clay"],
                ["schools", "text-safe"],
              ] as const
            ).map(([key, tone], i) => (
              <Reveal key={key} delay={i * 0.06}>
                <div className="flex h-full flex-col gap-3 rounded-xl border border-line bg-surface p-6 shadow-soft">
                  <span className={`font-mono text-[10px] tracking-[0.18em] uppercase ${tone}`}>
                    {key}
                  </span>
                  <h3 className="font-display text-xl font-medium text-ink">
                    {tLookup(`panel.${key}` as never)}
                  </h3>
                  <p className="text-sm leading-relaxed text-secondary">
                    {tLookup(`panel.${key}Detail` as never)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Area comparison table (AEO/AI-overview surface) ──────── */}
        <section className="border-y border-line bg-surface">
          <div className="mx-auto w-full max-w-6xl px-6 py-20">
            <Reveal>
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                Quick comparison
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
                How the parts of the county differ.
              </h2>
            </Reveal>
            <Reveal delay={0.05}>
              <DataTable
                caption="Buncombe County areas at a glance"
                columns={["Area", "Housing", "Walkability", "Rules set by"]}
                rows={[
                  ["Downtown Asheville", "Condominiums and lofts", "Highest", "City of Asheville"],
                  ["West Asheville", "1920s bungalows, infill", "High on Haywood Rd", "City of Asheville"],
                  ["Montford", "Victorian and Craftsman", "High to downtown", "City of Asheville"],
                  ["Black Mountain", "In-town and hillside", "Good in town", "Town of Black Mountain"],
                  ["Weaverville", "In-town and subdivisions", "Good in town", "Town of Weaverville"],
                  ["Swannanoa", "Mixed, older stock", "Low", "Buncombe County"],
                  ["Arden", "1980s–2000s subdivisions", "Low", "Buncombe County"],
                ]}
                note="Qualitative only. Rental rules, zoning, and school assignment all depend on the specific parcel — use the address lookup."
              />
            </Reveal>
          </div>
        </section>

        {/* ── Neighborhoods ────────────────────────────────────────── */}
        <section className="mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
          <Reveal>
            <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
              Neighborhoods
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
              {t("neighborhoodsHeading")}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary">
              {t("neighborhoodsSubhead")}
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredNeighborhoods.map((n, i) => (
              <Reveal key={n.slug} delay={i * 0.04}>
                <Link
                  href={`/neighborhoods/${n.slug}`}
                  className="group flex h-full flex-col gap-2 rounded-xl border border-line bg-surface p-6 transition-all duration-300 hover:border-river/40 hover:shadow-float"
                >
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    {REGION_LABELS[n.region]}
                  </span>
                  <h3 className="font-display text-xl font-medium text-ink group-hover:text-river">
                    {n.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-secondary">{n.summary}</p>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mt-8">
            <Link
              href="/neighborhoods"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
            >
              All {NEIGHBORHOODS.length} areas →
            </Link>
          </div>
        </section>

        {/* ── Guides + contextual affiliate ────────────────────────── */}
        <section className="border-y border-line bg-surface">
          <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
            <Reveal>
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                Guides
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
                {t("guidesHeading")}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-secondary">
                {t("guidesSubhead")}
              </p>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {topGuides.map((g, i) => (
                <Reveal key={g.slug} delay={i * 0.05}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="group flex h-full flex-col gap-3 rounded-xl border border-line bg-paper/40 p-6 transition-all duration-300 hover:border-contour/40"
                  >
                    <h3 className="font-display text-lg font-medium text-ink group-hover:text-contour">
                      {g.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-secondary">{g.excerpt}</p>
                    <span className="mt-auto pt-2 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      Read the guide →
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-8">
              <AffiliateBlock surface="hero" placement="homepage" limit={2} />
            </div>
          </div>
        </section>

        {/* ── Lead capture ─────────────────────────────────────────── */}
        <section className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                Local professionals
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
                {t("leadHeading")}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-secondary">
                {t("leadBody")}
              </p>
              <div className="mt-6">
                <Link
                  href="/directory"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
                >
                  {t("directoryHeading")} →
                </Link>
              </div>
            </Reveal>
            <LeadForm source="footer_contact" compact />
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────── */}
        <section className="border-t border-line bg-surface">
          <div className="mx-auto w-full max-w-3xl px-6 py-20">
            <Reveal>
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                Questions
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
                {t("faqHeading")}
              </h2>
            </Reveal>
            <div className="mt-8 divide-y divide-line border-y border-line">
              {faqs.map((f, i) => (
                <Reveal key={f.q} delay={i * 0.03}>
                  <details className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-ink transition-colors hover:text-river">
                      {f.q}
                      <span
                        aria-hidden="true"
                        className="text-muted transition-transform duration-300 group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-secondary">
                      {f.a}
                    </p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Methodology trust link ───────────────────────────────── */}
        <section className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Methodology
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-secondary">
              Every panel names its dataset and the date it was last updated. If
              a source is unreachable, the panel says so and links to the
              official record instead of showing an estimate. Read the full{" "}
              <Link
                href="/methodology"
                className="text-river underline decoration-river/30 underline-offset-2 hover:text-ink"
              >
                methodology and sources
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
