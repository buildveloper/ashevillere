import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import NeighborhoodMapLoader from "@/components/neighborhoods/NeighborhoodMapLoader";
import AffiliateBlock, { AffiliateModule } from "@/components/monetization/AffiliateBlock";
import LeadForm from "@/components/LeadForm";
import LanguageNotice from "@/components/LanguageNotice";
import { Badge } from "@/components/ui/primitives";
import {
  NEIGHBORHOODS,
  REGION_LABELS,
  getNeighborhood,
  neighborsOf,
} from "@/lib/content/neighborhoods";
import { getGuide } from "@/lib/content/guides";
import { neighborhoodView } from "@/lib/maps";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import {
  breadcrumbSchema,
  faqPageSchema,
  graph,
  placeSchema,
} from "@/lib/schema";
import { socialMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    NEIGHBORHOODS.map((n) => ({ locale, slug: n.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const n = getNeighborhood(slug);
  if (!n) return {};
  return {
    ...socialMetadata({
      title: `${n.name}, Asheville NC — neighborhood guide`,
      description: n.summary,
      path: `/neighborhoods/${slug}`,
      locale,
    }),
    title: `${n.name}, Asheville NC — neighborhood guide`,
    description: n.summary,
    alternates: {
      canonical: canonicalPath(`/neighborhoods/${slug}`, locale),
      languages: languageAlternates(`/neighborhoods/${slug}`),
    },
  };
}

export default async function NeighborhoodPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const n = getNeighborhood(slug);
  if (!n) notFound();

  const t = await getTranslations("neighborhood");
  const tAff = await getTranslations("affiliate");
  const view = neighborhoodView(n.center, n.zoom);
  const related = neighborsOf(n);

  // Which guide to surface depends on what matters most about the area: a
  // river-adjacent neighborhood leads with flood, a county area with STR.
  const isFloodExposed = /flood|river|floodplain|Swannanoa River|French Broad/i.test(
    n.floodNote
  );
  const primaryGuide = isFloodExposed
    ? getGuide("flood-zones-and-insurance")
    : getGuide("str-rules-city-vs-county");

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Neighborhoods", path: "/neighborhoods" },
            { name: n.name, path: `/neighborhoods/${n.slug}` },
          ]),
          placeSchema({
            name: n.name,
            description: n.summary,
            path: `/neighborhoods/${n.slug}`,
            zipCodes: n.zipCodes,
            latitude: n.center[1],
            longitude: n.center[0],
          }),
          faqPageSchema(n.faqs),
        ])}
      />
      <main>
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <header className="mx-auto w-full max-w-6xl px-6 pb-10 pt-32">
          <Link
            href="/neighborhoods"
            className="font-mono text-[11px] text-river transition-colors hover:text-ink"
          >
            ← ALL AREAS
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge tone="accent">{REGION_LABELS[n.region]}</Badge>
            {n.zipCodes.map((zip) => (
              <Badge key={zip}>{zip}</Badge>
            ))}
          </div>
          <h1 className="mt-4 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl lg:text-6xl">
            {n.name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
            {n.summary}
          </p>
        </header>

        <div className="mx-auto w-full max-w-6xl px-6">
          {locale === "es" && (
            <div className="mb-8">
              <LanguageNotice />
            </div>
          )}

          <NeighborhoodMapLoader
            center={view.center}
            zoom={view.zoom}
            label={n.name}
            className="h-[260px] w-full md:h-[340px]"
          />
          <p className="mt-2 font-mono text-[10px] leading-relaxed text-muted">
            {n.name} · {n.center[1].toFixed(4)}, {n.center[0].toFixed(4)} ·
            APPROXIMATE CENTER, NOT A BOUNDARY · MAP © OPENSTREETMAP CONTRIBUTORS
          </p>
        </div>

        {/* ── Body ─────────────────────────────────────────────────── */}
        <div className="mx-auto w-full max-w-6xl px-6">
          <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_320px] lg:items-start">
            <div className="space-y-12">
              <section>
                <h2 className="font-display text-2xl font-medium text-ink">
                  {t("characterHeading")}
                </h2>
                <div className="prose-editorial mt-4 max-w-2xl space-y-4">
                  {n.character.map((para, i) => (
                    <p key={i} className="text-base leading-relaxed text-secondary">
                      {para}
                    </p>
                  ))}
                </div>
              </section>

              {/* Housing + price context */}
              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface p-6">
                  <h2 className="font-display text-lg font-medium text-ink">
                    {t("homeTypesHeading")}
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {n.homeTypes.map((h) => (
                      <li
                        key={h}
                        className="flex gap-2 text-sm leading-relaxed text-secondary"
                      >
                        <span aria-hidden="true" className="text-contour">
                          —
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-line bg-surface p-6">
                  <h2 className="font-display text-lg font-medium text-ink">
                    {t("priceHeading")}
                  </h2>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
                    {n.priceContext.band}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {n.priceContext.drivers.map((d) => (
                      <li key={d} className="text-xs leading-relaxed text-secondary">
                        · {d}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
                    {t("priceNote")}
                  </p>
                </div>
              </section>

              {/* Flood */}
              <section>
                <h2 className="font-display text-2xl font-medium text-ink">
                  {t("floodHeading")}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary">
                  {n.floodNote}
                </p>
                {primaryGuide && (
                  <Link
                    href={`/guides/${primaryGuide.slug}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
                  >
                    {primaryGuide.title} →
                  </Link>
                )}
              </section>

              {/* STR */}
              <section>
                <h2 className="font-display text-2xl font-medium text-ink">
                  {t("strHeading")}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary">
                  {n.strNote}
                </p>
                <Link
                  href="/guides/str-rules-city-vs-county"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
                >
                  City vs. county rules →
                </Link>
              </section>

              {/* Amenities / schools / getting around */}
              <section className="grid gap-4 sm:grid-cols-2">
                <div>
                  <h2 className="font-display text-lg font-medium text-ink">
                    {t("amenitiesHeading")}
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {n.amenities.map((a) => (
                      <li key={a} className="flex gap-2 text-sm leading-relaxed text-secondary">
                        <span aria-hidden="true" className="text-river">
                          —
                        </span>
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="font-display text-lg font-medium text-ink">
                    {t("schoolsHeading")}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-secondary">
                    {n.schoolsNote}
                  </p>
                  <h2 className="mt-6 font-display text-lg font-medium text-ink">
                    {t("walkabilityHeading")}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-secondary">
                    {n.walkability}
                  </p>
                  {n.transitNote && (
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {n.transitNote}
                    </p>
                  )}
                </div>
              </section>

              {/* FAQ */}
              <section>
                <h2 className="font-display text-2xl font-medium text-ink">
                  {t("faqHeading")}
                </h2>
                <div className="mt-4 divide-y divide-line border-y border-line">
                  {n.faqs.map((f) => (
                    <details key={f.q} className="group py-4">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-ink transition-colors hover:text-river">
                        {f.q}
                        <span
                          aria-hidden="true"
                          className="text-muted transition-transform duration-300 group-open:rotate-45"
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary">
                        {f.a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            </div>

            {/* ── Sidebar ──────────────────────────────────────────── */}
            <aside className="space-y-6 lg:sticky lg:top-24">
              <div className="rounded-xl border border-contour/40 bg-surface p-6">
                <p className="font-mono text-[10px] tracking-[0.18em] text-contour uppercase">
                  Check a specific address
                </p>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  Neighborhood notes are general. The flood zone, rental
                  jurisdiction, and school assignment all depend on the parcel.
                </p>
                <Link
                  href="/#lookup"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-medium text-card transition-colors hover:bg-brand-hover"
                >
                  {t("checkAddress")}
                </Link>
              </div>

              <AffiliateModule
                surface="neighborhood"
                placement={`neighborhood-${n.slug}`}
                category="insurance"
              />

              <AffiliateBlock
                surface="neighborhood"
                placement={`neighborhood-${n.slug}`}
                limit={2}
              />
            </aside>
          </div>

          {/* ── Lead capture ───────────────────────────────────────── */}
          <section className="mt-14">
            <LeadForm
              source="neighborhood"
              headingOverride={`Looking in ${n.name}?`}
            />
          </section>

          {/* ── Related ────────────────────────────────────────────── */}
          {related.length > 0 && (
            <section className="mt-16 border-t border-line pt-10">
              <h2 className="font-display text-2xl font-medium text-ink">
                {t("relatedHeading")}
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/neighborhoods/${r.slug}`}
                    className="group rounded-xl border border-line bg-surface p-5 transition-all duration-300 hover:border-river/40"
                  >
                    <h3 className="font-display text-base font-medium text-ink group-hover:text-river">
                      {r.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-secondary">
                      {r.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <p className="mt-12 max-w-3xl text-[11px] leading-relaxed text-muted">
            Neighborhood descriptions are editorial context about a general
            area and are not property records. Flood, rental, and school rules
            apply to specific parcels and change over time — verify with the
            cited official sources and the {tAff("disclosure")}
          </p>
        </div>
      </main>
    </>
  );
}
