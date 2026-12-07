import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import LeadForm from "@/components/LeadForm";
import { DataTable } from "@/components/ui/primitives";
import { usdFromCents } from "@/lib/utils";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return {
    title: "Placements and partnership",
    description:
      "Flat-fee directory placements for local businesses, and acquisition or partnership inquiries for the site itself.",
    alternates: {
      canonical: "/partnership",
      languages: {
        en: "/partnership",
        es: "/es/partnership",
        "x-default": "/partnership",
      },
    },
  };
}

/**
 * Partnership page. Deliberately states the revenue model before the form, so
 * a prospective provider understands it is a flat fee and not a per-lead deal.
 */
export default async function PartnershipPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        Partnership
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
        Reach people before they decide.
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-secondary">
        AshevilleRE is read by buyers researching flood risk, rental rules, and
        recovery before they make an offer — a narrow, high-intent audience that
        is hard to reach anywhere else.
      </p>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-medium text-ink">
          How the model works
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary">
          Placements are flat fees for a fixed window. The price does not change
          with the number of inquiries, which is the only structure consistent
          with North Carolina law for an unlicensed publisher. We do not sell
          leads, take referral fees, or accept compensation tied to a
          transaction.
        </p>

        <div className="mt-6">
          <DataTable
            caption="Placement tiers"
            columns={["Tier", "What you get", "Example window"]}
            rows={[
              [
                "Directory (free)",
                "Basic profile, alphabetical placement",
                "Ongoing while listed",
              ],
              [
                "Featured",
                "Profile above free listings, richer detail, profile lead form",
                "6–12 months",
              ],
              [
                "Spotlight",
                "Top placement on relevant neighborhood and guide pages",
                "6–12 months",
              ],
            ]}
            note="Fees are quoted per window and vary by tier and duration. Every placement is labeled as paid on the page."
          />
        </div>

        <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted">
          Current example inventory ranges from {usdFromCents(30_000)} to{" "}
          {usdFromCents(60_000)} per window in the seed data — that is
          placeholder pricing for the operator to replace, not a quote.
        </p>
      </section>

      <section className="mt-12 rounded-xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-medium text-ink">
          Acquisition and partnership
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-secondary">
          The site is built to be handed over: content lives in typed modules,
          operational data lives in a single database, every metric exports to
          CSV, and the lookup is a self-contained public-data asset that does not
          depend on any paid vendor. A local brokerage, investment firm, or
          hospitality group could take it over without rebuilding anything.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-secondary">
          If that is your interest, say so in the form and include what you would
          want to see.
        </p>
      </section>

      <div className="mt-10">
        <LeadForm source="partnership" />
      </div>
    </main>
  );
}
