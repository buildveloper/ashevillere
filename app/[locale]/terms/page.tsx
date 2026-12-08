import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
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
      title: "Terms of use",
      description: "The terms that govern use of AshevilleRE: informational data only, no brokerage services, affiliate disclosure, and no warranty.",
      path: "/terms",
      locale,
    }),
    title: "Terms of use",
    description:
      "The terms that govern use of AshevilleRE: informational data only, no brokerage services, affiliate disclosure, and no warranty.",
    alternates: {
      canonical: canonicalPath("/terms", locale),
      languages: languageAlternates("/terms"),
    },
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        Terms
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
        Terms of use.
      </h1>

      <div className="prose-editorial mt-8 space-y-6">
        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Informational only
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            AshevilleRE publishes public records and editorial context for
            informational purposes. Data is provided &ldquo;as is.&rdquo; It may
            be incomplete, out of date, or superseded by an official
            determination. Nothing here is legal, tax, insurance, financial, or
            appraisal advice.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            No brokerage services
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            AshevilleRE is not a real estate brokerage, and the operator is not a
            licensed North Carolina real estate agent or broker. The site does
            not list properties for sale, represent buyers or sellers, negotiate
            transactions, or receive compensation tied to a lead, referral, or
            transaction.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Directory and placements
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            Directory listings describe independent businesses. A paid placement
            buys ordering and a richer profile for a fixed fee and is labeled as
            paid. Listing a business is not an endorsement, a verification of
            licensing, or a guarantee of work quality. Verify licenses and
            insurance directly with the relevant licensing board and the
            business.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Affiliate disclosure
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            Some outbound links are affiliate links. If you purchase through
            them, the site may receive a commission from the vendor at no
            additional cost to you. Affiliate blocks are labeled and use a
            sponsored link attribute.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Acceptable use
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            Automated access is rate-limited. Do not attempt to scrape the
            lookup in bulk, submit false leads, or interfere with the service.
            Access may be limited or blocked to protect availability.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Limitation of liability
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            To the extent permitted by law, AshevilleRE and its operator are not
            liable for decisions made in reliance on the site, including
            decisions about a property, a flood determination, an insurance
            product, or a professional engagement. Verify with the cited
            official sources and a licensed professional before acting.
          </p>
        </section>
      </div>
    </main>
  );
}
