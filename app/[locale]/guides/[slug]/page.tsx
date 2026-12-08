import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import { AffiliateModule } from "@/components/monetization/AffiliateBlock";
import LeadForm from "@/components/LeadForm";
import { DataTable } from "@/components/ui/primitives";
import {
  GUIDES,
  GUIDE_CATEGORY_LABELS,
  GUIDE_DISCLAIMER,
  getGuide,
  guideLastReviewed,
  relatedGuidesFor,
  sectionId,
} from "@/lib/content/guides";
import { getNeighborhood } from "@/lib/content/neighborhoods";
import { breadcrumbSchema, graph, guideSchema } from "@/lib/schema";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import { socialMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    GUIDES.map((g) => ({ locale, slug: g.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};

  // Use the Spanish title and answer when a Spanish body exists, so the
  // document title matches the H1 rather than silently staying English.
  const esBody = locale === "es" ? guide.es : undefined;
  const title = esBody?.title ?? guide.title;
  const description = (esBody?.answer ?? guide.answer).slice(0, 300);

  return {
    ...socialMetadata({
      title,
      description,
      path: `/guides/${slug}`,
      locale,
    }),
    title,
    description,
    alternates: {
      canonical: canonicalPath(`/guides/${slug}`, locale),
      languages: languageAlternates(`/guides/${slug}`),
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const guide = getGuide(slug);
  if (!guide) notFound();

  const t = await getTranslations("guide");

  // Spanish body when it exists; otherwise the English body renders under a
  // visible language notice. No machine translation of legal or data claims.
  const body = locale === "es" && guide.es ? guide.es : null;
  const title = body?.title ?? guide.title;
  const answer = body?.answer ?? guide.answer;
  const sections = body?.sections ?? guide.sections;

  const related = relatedGuidesFor(guide);
  const neighborhoods = (guide.relatedNeighborhoods ?? [])
    .map((s) => getNeighborhood(s))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  const categoryLabel = GUIDE_CATEGORY_LABELS[guide.category];

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
            { name: title, path: `/guides/${guide.slug}` },
          ]),
          guideSchema({
            headline: title,
            description: (body ? body.answer : guide.answer).slice(0, 300),
            path: `/guides/${guide.slug}`,
            dateModified: guideLastReviewed(guide),
            inLanguage: body ? "es" : "en",
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <Link
          href="/guides"
          className="font-mono text-[11px] text-river transition-colors hover:text-ink"
        >
          ← ALL GUIDES
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_300px] lg:items-start">
          <article className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
              {t("eyebrow")} · {categoryLabel}
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
              {title}
            </h1>

            {/* The direct answer. This is the block answer engines lift, and
                it is also the fastest thing for a human to read. */}
            <div className="mt-6 rounded-xl border-l-2 border-contour bg-surface/60 py-4 pl-5">
              <p className="text-base leading-relaxed text-ink">{answer}</p>
            </div>

            {locale === "es" && !body && (
              <div className="mt-6 rounded-xl border border-dashed border-line bg-surface p-4">
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                  EN · ES
                </p>
                <p className="mt-1 text-sm leading-relaxed text-secondary">
                  Esta guía está escrita en inglés. La consulta de direcciones,
                  la navegación y varias guías están disponibles en español.
                </p>
              </div>
            )}

            {/* Table of contents */}
            <nav className="mt-10 rounded-xl border border-line bg-surface p-5">
              <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                {t("contents")}
              </p>
              <ol className="mt-3 space-y-1.5">
                {sections.map((s, i) => (
                  <li key={sectionId(s)} className="text-sm">
                    <a
                      href={`#${sectionId(s)}`}
                      className="text-secondary transition-colors hover:text-river"
                    >
                      <span className="mr-2 font-mono text-[10px] text-muted">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="mt-12 space-y-12">
              {sections.map((s, index) => (
                <section key={sectionId(s)} id={sectionId(s)} className="scroll-mt-24">
                  <h2 className="font-display text-2xl font-medium text-ink">
                    {s.heading}
                  </h2>
                  <div className="prose-editorial mt-4 space-y-4">
                    {s.body.map((para, i) => (
                      <p key={i} className="text-base leading-relaxed text-secondary">
                        {para}
                      </p>
                    ))}
                  </div>

                  {s.bullets && (
                    <ul className="mt-4 space-y-2">
                      {s.bullets.map((b, i) => (
                        <li
                          key={i}
                          className="flex gap-3 text-sm leading-relaxed text-secondary"
                        >
                          <span aria-hidden="true" className="text-contour">
                            —
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {s.table && (
                    <DataTable
                      caption={s.table.caption}
                      columns={s.table.columns}
                      rows={s.table.rows}
                      note={s.table.note}
                    />
                  )}

                  {/* One contextual affiliate after the first substantive
                      section, where the reader has a real question. */}
                  {index === 0 && (
                    <AffiliateModule
                      surface="guide"
                      placement={`guide-${guide.slug}`}
                      category={
                        guide.category === "flood"
                          ? "insurance"
                          : guide.category === "mortgage"
                            ? "mortgage"
                            : guide.category === "moving"
                              ? "moving"
                              : guide.category === "str"
                                ? "strTools"
                                : "insurance"
                      }
                    />
                  )}
                </section>
              ))}
            </div>

            {/* Sources */}
            <section className="mt-14 rounded-xl border border-line bg-surface p-6">
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                {t("sourcesHeading")}
              </p>
              <ul className="mt-4 space-y-3">
                {guide.sources.map((s) => (
                  <li key={s.label} className="text-sm">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-river transition-colors hover:text-ink"
                    >
                      {s.label} ↗
                    </a>
                    <span className="ml-2 font-mono text-[11px] text-muted">
                      · {s.lastUpdated}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                {guide.disclaimer ?? GUIDE_DISCLAIMER}
              </p>
            </section>

            <div className="mt-10">
              <LeadForm source="guide" compact headingOverride={title} />
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-xl border border-contour/40 bg-surface p-6">
              <p className="font-mono text-[10px] tracking-[0.18em] text-contour uppercase">
                Check an address
              </p>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                Rules and zones apply to specific parcels. Look up any Buncombe
                County address to see what actually applies.
              </p>
              <Link
                href="/#lookup"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-medium text-card transition-colors hover:bg-brand-hover"
              >
                Free address lookup
              </Link>
            </div>

            {neighborhoods.length > 0 && (
              <div className="rounded-xl border border-line bg-surface p-6">
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                  Areas in this guide
                </p>
                <ul className="mt-3 space-y-2">
                  {neighborhoods.map((n) => (
                    <li key={n.slug}>
                      <Link
                        href={`/neighborhoods/${n.slug}`}
                        className="text-sm text-secondary transition-colors hover:text-river"
                      >
                        {n.name} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {/* Related guides */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-line pt-10">
            <h2 className="font-display text-2xl font-medium text-ink">
              {t("relatedHeading")}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/guides/${r.slug}`}
                  className="group rounded-xl border border-line bg-surface p-5 transition-all duration-300 hover:border-contour/40"
                >
                  <h3 className="font-display text-base font-medium text-ink group-hover:text-contour">
                    {r.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-secondary">
                    {r.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
