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
      title: "Privacy",
      description: "What AshevilleRE collects, what it deliberately does not collect, how long it keeps it, and how to have it removed.",
      path: "/privacy",
      locale,
    }),
    title: "Privacy",
    description:
      "What AshevilleRE collects, what it deliberately does not collect, how long it keeps it, and how to have it removed.",
    alternates: {
      canonical: canonicalPath("/privacy", locale),
      languages: languageAlternates("/privacy"),
    },
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        Privacy
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
        What is collected, and what is not.
      </h1>

      <div className="prose-editorial mt-8 space-y-6">
        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            The address lookup
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            A completed lookup stores an anonymous row containing the ZIP area,
            a timestamp, which of the four panels returned a real result, and the
            flood-zone or jurisdiction category when relevant. It does not store
            the street address, the coordinates, your IP address, or anything
            that identifies you.
          </p>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            The address you type is sent to the U.S. Census Bureau geocoder and,
            when needed, to Buncombe County GIS so it can be resolved to
            coordinates. Those are public agencies and the request is the same
            one their own websites make. Nothing is sent to an advertising
            network.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Lead forms
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            When you submit a lead form, we store the name, email, phone and
            message you provided, the page you submitted from, and the panels
            that had returned results at that moment. We also store a salted
            one-way hash of your IP address, used only to detect abuse. The raw
            IP is never stored, and the hash cannot be reversed into an address.
          </p>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            The submission is forwarded to the independent local professional you
            asked about and, for operational purposes, to the site operator. It
            is not sold to a list broker. There is no fee to you.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Newsletter
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            Signup is double opt-in. Your address is stored as pending until you
            click the confirmation link, and only confirmed addresses are counted
            or mailed. Every email includes an unsubscribe link that takes effect
            immediately.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Affiliate clicks
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            Outbound affiliate links route through a redirect on this site, which
            records the program, the page it was clicked from, and a timestamp.
            No visitor identifier is attached — the record answers &ldquo;which
            placement gets clicked,&rdquo; not &ldquo;who clicked it.&rdquo;
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Cookies
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            The site uses a theme preference in local storage, and one cookie to
            remember a language choice so it is not overridden on your next
            visit. There are no advertising or cross-site tracking cookies.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-medium text-ink">
            Retention and removal
          </h2>
          <p className="mt-2 text-base leading-relaxed text-secondary">
            Anonymous lookup rows are retained in aggregate indefinitely because
            they contain nothing that identifies a person. Lead records are
            retained for as long as needed to answer the inquiry and demonstrate
            demand. You can ask to have a lead record or newsletter subscription
            deleted by writing through the contact page.
          </p>
        </section>
      </div>
    </main>
  );
}
