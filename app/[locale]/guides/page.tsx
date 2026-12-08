import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import { GUIDES, GUIDE_CATEGORY_LABELS, type GuideCategory } from "@/lib/content/guides";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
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
      title: "Buncombe County buying guides",
      description: "Plain-language guides to Buncombe County flood zones, short-term rental rules, insurance, the market, and Hurricane Helene recovery — every claim cited to an official source.",
      path: "/guides",
      locale,
    }),
    title: "Buncombe County buying guides",
    description:
      "Plain-language guides to Buncombe County flood zones, short-term rental rules, insurance, the market, and Hurricane Helene recovery — every claim cited to an official source.",
    alternates: {
      canonical: canonicalPath("/guides", locale),
      languages: languageAlternates("/guides"),
    },
  };
}

const CATEGORY_ORDER: GuideCategory[] = [
  "market",
  "flood",
  "str",
  "recovery",
  "insurance",
  "mortgage",
  "moving",
  "audience",
];

export default async function GuidesIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    label: GUIDE_CATEGORY_LABELS[category],
    items: GUIDES.filter((g) => g.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
          ]),
          itemListSchema({
            name: "Buncombe County buying guides",
            items: GUIDES.map((g) => ({ name: g.title, path: `/guides/${g.slug}` })),
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          Guides
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          The parts that are hard to Google.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
          Flood zones, rental rules, insurance, the market, and what changed
          after Helene. Each guide opens with the direct answer, then shows the
          sources behind it.
        </p>

        <div className="mt-14 space-y-12">
          {grouped.map((group) => (
            <section key={group.category}>
              <h2 className="border-b border-line pb-3 font-display text-2xl font-medium text-ink">
                {group.label}
              </h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {group.items.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    className="group flex h-full flex-col gap-2 rounded-xl border border-line bg-surface p-6 transition-all duration-300 hover:border-contour/40 hover:shadow-float"
                  >
                    <h3 className="font-display text-xl font-medium text-ink group-hover:text-contour">
                      {g.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-secondary">{g.excerpt}</p>
                    <span className="mt-auto pt-3 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      {g.sources.length} cited sources →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
