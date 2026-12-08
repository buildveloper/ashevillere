import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import { NEIGHBORHOODS, neighborhoodsByRegion } from "@/lib/content/neighborhoods";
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
      title: "Buncombe County neighborhoods and areas",
      description: "Hand-written guides to the neighborhoods and communities of Buncombe County, NC — housing stock, walkability, flood exposure, and the short-term rental rules that apply to each.",
      path: "/neighborhoods",
      locale,
    }),
    title: "Buncombe County neighborhoods and areas",
    description:
      "Hand-written guides to the neighborhoods and communities of Buncombe County, NC — housing stock, walkability, flood exposure, and the short-term rental rules that apply to each.",
    alternates: {
      canonical: canonicalPath("/neighborhoods", locale),
      languages: languageAlternates("/neighborhoods"),
    },
  };
}

export default async function NeighborhoodsIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("neighborhood");
  const groups = neighborhoodsByRegion();

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Neighborhoods", path: "/neighborhoods" },
          ]),
          itemListSchema({
            name: "Buncombe County neighborhoods",
            items: NEIGHBORHOODS.map((n) => ({
              name: n.name,
              path: `/neighborhoods/${n.slug}`,
            })),
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          {t("allNeighborhoods")}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          Every part of Buncombe County, in plain language.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
          {NEIGHBORHOODS.length} areas, each with its housing stock,
          walkability, flood exposure, and the short-term rental rules that
          actually apply. Each page links to the lookup so you can check a
          specific address.
        </p>

        <div className="mt-14 space-y-14">
          {groups.map((group) => (
            <section key={group.region}>
              <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                <h2 className="font-display text-2xl font-medium text-ink">
                  {group.label}
                </h2>
                <span className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                  {group.items.length} areas
                </span>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((n) => (
                  <Link
                    key={n.slug}
                    href={`/neighborhoods/${n.slug}`}
                    className="group flex h-full flex-col gap-2 rounded-xl border border-line bg-surface p-6 transition-all duration-300 hover:border-river/40 hover:shadow-float"
                  >
                    <h3 className="font-display text-xl font-medium text-ink group-hover:text-river">
                      {n.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-secondary">{n.summary}</p>
                    <span className="mt-auto pt-3 font-mono text-[10px] text-muted">
                      {n.zipCodes.join(" · ")}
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
