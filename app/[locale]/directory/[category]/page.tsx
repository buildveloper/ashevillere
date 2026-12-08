import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import { Badge, Disclosure } from "@/components/ui/primitives";
import { loadProviders } from "@/lib/directory-data";
import {
  DIRECTORY_DISCLOSURE,
  effectiveTier,
  isFeaturedActive,
  providersInCategory,
  shouldShowLicense,
  type ProviderCategory,
} from "@/lib/directory";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import { socialMetadata } from "@/lib/seo";

const CATEGORIES: ProviderCategory[] = [
  "agent",
  "inspector",
  "insurer",
  "lender",
  "attorney",
  "title",
  "mover",
  "contractor",
];

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    CATEGORIES.map((category) => ({ locale, category }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category } = await params;
  if (!CATEGORIES.includes(category as ProviderCategory)) return {};
  const t = await getTranslations({ locale, namespace: "directory" });
  const label = t(`category.${category}` as never);
  return {
    ...socialMetadata({
      title: `${label} in Buncombe County`,
      description: `${label} working in Buncombe County, NC. Independent businesses, with paid placements clearly labeled. AshevilleRE is not a brokerage and takes no fee per lead or per transaction.`,
      path: `/directory/${category}`,
      locale,
    }),
    title: `${label} in Buncombe County`,
    description: `${label} working in Buncombe County, NC. Independent businesses, with paid placements clearly labeled. AshevilleRE is not a brokerage and takes no fee per lead or per transaction.`,
    alternates: {
      canonical: canonicalPath(`/directory/${category}`, locale),
      languages: languageAlternates(`/directory/${category}`),
    },
  };
}

export default async function DirectoryCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category } = await params;
  setRequestLocale(locale);

  if (!CATEGORIES.includes(category as ProviderCategory)) notFound();
  const cat = category as ProviderCategory;

  const t = await getTranslations("directory");
  const all = await loadProviders();
  const listings = providersInCategory(all, cat);
  const label = t(`category.${cat}` as never);

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Directory", path: "/directory" },
            { name: label, path: `/directory/${cat}` },
          ]),
          itemListSchema({
            name: `${label} in Buncombe County`,
            items: listings.map((p) => ({
              name: p.name,
              path: `/directory/${cat}/${p.slug}`,
            })),
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <Link
          href="/directory"
          className="font-mono text-[11px] text-river transition-colors hover:text-ink"
        >
          ← DIRECTORY
        </Link>
        <h1 className="mt-6 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          {label}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary">
          {t("subhead")}
        </p>

        <div className="mt-6 max-w-3xl">
          <Disclosure>{DIRECTORY_DISCLOSURE}</Disclosure>
        </div>

        {listings.length === 0 ? (
          <p className="mt-12 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-secondary">
            {t("empty")}
          </p>
        ) : (
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {listings.map((p) => {
              const featured = isFeaturedActive(p);
              const tier = effectiveTier(p);
              return (
                <Link
                  key={p.slug}
                  href={`/directory/${cat}/${p.slug}`}
                  className={`group flex h-full flex-col gap-3 rounded-xl border bg-surface p-6 transition-all duration-300 hover:shadow-float ${
                    featured
                      ? "border-contour/40"
                      : "border-line hover:border-river/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {tier === "spotlight" && (
                      <Badge tone="accent">{t("sponsored")}</Badge>
                    )}
                    {tier === "featured" && (
                      <Badge tone="accent">{t("featured")}</Badge>
                    )}
                    <span className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      {label}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-medium text-ink group-hover:text-river">
                    {p.name}
                  </h2>
                  {p.brokerage && (
                    <p className="text-xs text-muted">{p.brokerage}</p>
                  )}
                  {p.bio && (
                    <p className="text-sm leading-relaxed text-secondary">{p.bio}</p>
                  )}
                  {shouldShowLicense(p) && p.licenseNumber && (
                    <p className="font-mono text-[10px] text-muted">
                      {t("license")} {p.licenseNumber}
                    </p>
                  )}
                  <span className="mt-auto pt-2 font-mono text-[10px] tracking-[0.14em] text-river uppercase">
                    View profile →
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
