import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import LeadForm from "@/components/LeadForm";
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
      title: "Contact",
      description: "Corrections, data questions, listing inquiries, and partnership requests for AshevilleRE.",
      path: "/contact",
      locale,
    }),
    title: "Contact",
    description:
      "Corrections, data questions, listing inquiries, and partnership requests for AshevilleRE.",
    alternates: {
      canonical: canonicalPath("/contact", locale),
      languages: languageAlternates("/contact"),
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        Contact
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
        Corrections and questions.
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-secondary">
        If a data panel is wrong, include the address and the source that
        contradicts it — that is the fastest route to a fix. Listing and
        partnership inquiries are fine too.
      </p>

      <div className="mt-10">
        <LeadForm source="footer_contact" />
      </div>

      <div className="mt-10 rounded-xl border border-line bg-surface p-6">
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
          Before you write
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-secondary">
          <li>· Data questions are usually answered by the methodology page.</li>
          <li>
            · AshevilleRE is not a brokerage and cannot answer questions about a
            specific transaction, offer, or contract.
          </li>
          <li>
            · Flood determinations, insurance quotes, and appraisals require a
            licensed professional or the issuing agency.
          </li>
        </ul>
      </div>
    </main>
  );
}
