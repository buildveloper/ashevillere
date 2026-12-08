import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import JsonLd from "@/components/seo/JsonLd";
import { Disclosure } from "@/components/ui/primitives";
import { loadProviders } from "@/lib/directory-data";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import {
  DIRECTORY_DISCLOSURE,
  categoryHasProviders,
  type ProviderCategory,
} from "@/lib/directory";
import { breadcrumbSchema, graph, itemListSchema } from "@/lib/schema";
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
      title: "Buncombe County real estate and home service directory",
      description: "Independent agents, home inspectors, insurers, lenders, attorneys, title companies, movers, and contractors working in Buncombe County, NC. Paid placements are labeled.",
      path: "/directory",
      locale,
    }),
    title: "Buncombe County real estate and home service directory",
    description:
      "Independent agents, home inspectors, insurers, lenders, attorneys, title companies, movers, and contractors working in Buncombe County, NC. Paid placements are labeled.",
    alternates: {
      canonical: canonicalPath("/directory", locale),
      languages: languageAlternates("/directory"),
    },
  };
}

const CATEGORY_ORDER: ProviderCategory[] = [
  "agent",
  "inspector",
  "insurer",
  "lender",
  "attorney",
  "title",
  "mover",
  "contractor",
];

export default async function DirectoryIndex({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("directory");
  const all = await loadProviders();
  const visible = all.filter((p) => p.status === "active");

  const categories = CATEGORY_ORDER.map((category) => ({
    category,
    label: t(`category.${category}` as never),
    count: visible.filter((p) => p.category === category).length,
    hasAny: categoryHasProviders(all, category),
  })).filter((c) => c.hasAny);

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Directory", path: "/directory" },
          ]),
          itemListSchema({
            name: "Buncombe County service directory",
            items: categories.map((c) => ({
              name: c.label,
              path: `/directory/${c.category}`,
            })),
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          {t("heading")}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
          {t("subhead")}
        </p>

        <div className="mt-8 max-w-3xl rounded-xl border border-line bg-surface p-5">
          <Disclosure>{DIRECTORY_DISCLOSURE}</Disclosure>
        </div>

        {categories.length === 0 ? (
          <div className="mt-14 rounded-xl border border-dashed border-line bg-surface p-8">
            <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Directory opening soon
            </p>
            <h2 className="mt-3 font-display text-2xl font-medium text-ink">
              No listings yet.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-secondary">
              This directory lists local businesses only once each one has been
              verified — the business confirmed, the contact details tested, and
              any license number checked against the state licensing board. It
              is empty rather than filled with names we cannot vouch for.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-secondary">
              If you work in Buncombe County and want a listing, use the
              partnership page. Basic listings are free.
            </p>
            <Link
              href="/partnership"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors hover:bg-brand-hover"
            >
              Request a listing
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link
                key={c.category}
                href={`/directory/${c.category}`}
                className="group flex h-full flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-6 transition-all duration-300 hover:border-river/40 hover:shadow-float"
              >
                <div>
                  <h2 className="font-display text-xl font-medium text-ink group-hover:text-river">
                    {c.label}
                  </h2>
                </div>
                <span className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                  {c.count} {c.count === 1 ? "listing" : "listings"} →
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* Placed here rather than in a footer so a prospective provider sees
            the model before they ask. */}
        <section className="mt-16 max-w-3xl rounded-xl border border-line bg-surface p-6">
          <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            For providers
          </p>
          <h2 className="mt-2 font-display text-xl font-medium text-ink">
            How listings work.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary">
            Basic listings are free. Featured and spotlight positions are flat
            fees for a fixed window — the same price whether a placement
            generates zero inquiries or a hundred. AshevilleRE does not charge
            per lead, take a referral fee, or accept compensation tied to a
            transaction, which North Carolina law prohibits for unlicensed
            parties.
          </p>
          <Link
            href="/partnership"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
          >
            Ask about a placement →
          </Link>
        </section>
      </main>
    </>
  );
}
