import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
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
      title: "About AshevilleRE",
      description: "An independent Buncombe County property-information site. Not a brokerage, no MLS data, no referral fees — just public records with their sources attached.",
      path: "/about",
      locale,
    }),
    title: "About AshevilleRE",
    description:
      "An independent Buncombe County property-information site. Not a brokerage, no MLS data, no referral fees — just public records with their sources attached.",
    alternates: {
      canonical: canonicalPath("/about", locale),
      languages: languageAlternates("/about"),
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        About
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
        An independent record, not a sales pitch.
      </h1>

      <div className="prose-editorial mt-8 space-y-5">
        <p className="text-base leading-relaxed text-secondary">
          AshevilleRE exists because the information that decides a property
          purchase in Buncombe County is public but scattered. Flood zones live
          with FEMA, zoning with the county GIS, recovery records with the
          county&apos;s open data, school boundaries with a third system, and rental
          rules with whichever municipality happens to govern the parcel. None
          of those systems were designed to be read together.
        </p>
        <p className="text-base leading-relaxed text-secondary">
          The address lookup puts them in one place and attaches the source to
          each answer. When a source is unreachable, the panel says so rather
          than substituting an estimate. That constraint is the product: a tool
          that invents an answer is worse than one that admits it could not
          check.
        </p>

        <h2 className="font-display text-2xl font-medium text-ink">
          What this site is not
        </h2>
        <p className="text-base leading-relaxed text-secondary">
          AshevilleRE is not a real estate brokerage. The operator is not a
          licensed North Carolina real estate agent or broker. The site does not
          list properties for sale, represent buyers or sellers, negotiate
          transactions, or provide appraisals, legal advice, tax advice, or
          insurance advice.
        </p>
        <p className="text-base leading-relaxed text-secondary">
          It does not display MLS listings. That requires a data license this
          project does not have, so the site uses public records only — and
          always will unless that changes.
        </p>

        <h2 className="font-display text-2xl font-medium text-ink">
          How it is funded
        </h2>
        <p className="text-base leading-relaxed text-secondary">
          Two mechanisms are planned, and both are disclosed where they appear:
        </p>
        <ul className="space-y-2 text-base leading-relaxed text-secondary">
          <li className="flex gap-3">
            <span aria-hidden="true" className="text-contour">—</span>
            <span>
              <strong className="text-ink">Flat-fee placements.</strong> A local
              business pays a fixed amount for a fixed window of visibility. The
              price is the same whether the placement generates zero inquiries
              or a hundred.
            </span>
          </li>
          <li className="flex gap-3">
            <span aria-hidden="true" className="text-contour">—</span>
            <span>
              <strong className="text-ink">Affiliate links.</strong> Where an
              affiliate agreement exists, a link to an insurance, mortgage, or
              moving vendor can earn a commission, and the block says so. Today
              no such agreement is in place, so no affiliate block renders.
            </span>
          </li>
        </ul>
        <p className="text-base leading-relaxed text-secondary">
          Neither is running yet. The directory has no listings and there are no
          paid placements or affiliate links live, because both are factual
          claims about real businesses that have not been verified. What is
          running is the free address lookup, which is what the site is for.
        </p>
        <p className="text-base leading-relaxed text-secondary">
          There is no compensation tied to a lead, a referral, or a transaction.
          North Carolina law (G.S. 93A-2(a) / 93A-6(a)(9)) prohibits an
          unlicensed party from being paid for referring a client to a licensed
          broker, and the data model enforces that: a lead row has no price or
          value field and cannot express one.
        </p>

        <h2 className="font-display text-2xl font-medium text-ink">
          Corrections
        </h2>
        <p className="text-base leading-relaxed text-secondary">
          If something here is wrong, the fastest fix is a note with the source
          that contradicts it. Use the{" "}
          <Link
            href="/contact"
            className="text-river underline decoration-river/30 underline-offset-2 hover:text-ink"
          >
            contact page
          </Link>{" "}
          or read the{" "}
          <Link
            href="/methodology"
            className="text-river underline decoration-river/30 underline-offset-2 hover:text-ink"
          >
            methodology
          </Link>{" "}
          first, since it explains how each classification is produced.
        </p>
      </div>
    </main>
  );
}
