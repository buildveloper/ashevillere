import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LookupExperience from "@/components/LookupExperience";
import SearchShell from "@/components/SearchShell";
import JsonLd from "@/components/seo/JsonLd";
import LanguageNotice from "@/components/LanguageNotice";
import { faqsFor } from "@/lib/content/faqs";
import { breadcrumbSchema, faqPageSchema, graph, serviceSchema } from "@/lib/schema";
import { canonicalPath, languageAlternates } from "@/lib/utils";
import { socialMetadata } from "@/lib/seo";

/**
 * /lookup — the deep-linkable address lookup.
 *
 * Indexing rule: the bare /lookup page is indexable because it carries unique
 * explanatory content and an FAQ. A URL carrying an address is not — those are
 * generated per lookup, duplicate the panel chrome, and would put an unbounded
 * number of thin pages into the index. `robots: noindex` is applied whenever the
 * query string is present, while `follow` stays on so link equity still flows
 * to the neighborhood and guide pages.
 */
export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;

  const hasAddressParams = Boolean(
    sp.address || sp.lat || sp.lon || sp.zip
  );

  return {
    ...socialMetadata({
      title: "Address lookup — flood, STR, and recovery for any Buncombe County address",
      description: "Look up any Buncombe County address for its FEMA flood zone, short-term rental eligibility, Hurricane Helene recovery context, and school assignment. Free, no account required, every result cited.",
      path: "/lookup",
      locale,
    }),
    title: "Address lookup — flood, STR, and recovery for any Buncombe County address",
    description:
      "Look up any Buncombe County address for its FEMA flood zone, short-term rental eligibility, Hurricane Helene recovery context, and school assignment. Free, no account required, every result cited.",
    alternates: {
      canonical: canonicalPath("/lookup", locale),
      languages: languageAlternates("/lookup"),
    },
    ...(hasAddressParams ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function LookupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("lookup");
  const faqs = faqsFor("lookup");

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Address lookup", path: "/lookup" },
          ]),
          serviceSchema(),
          faqPageSchema(faqs),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          {t("title")}
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
          {t("introHeading")}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">
          {t("introBody")}
        </p>

        {locale === "es" && (
          <div className="mt-6 max-w-2xl">
            <LanguageNotice />
          </div>
        )}

        <div className="mt-10">
          <Suspense fallback={<SearchShell />}>
            <LookupExperience />
          </Suspense>
        </div>

        <section className="mt-20 max-w-3xl">
          <h2 className="font-display text-2xl font-medium text-ink">
            About this lookup
          </h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {faqs.map((f) => (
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
      </main>
    </>
  );
}
