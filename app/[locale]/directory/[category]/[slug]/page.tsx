import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import JsonLd from "@/components/seo/JsonLd";
import LeadForm from "@/components/LeadForm";
import { Badge, Disclosure } from "@/components/ui/primitives";
import { loadProviders } from "@/lib/directory-data";
import {
  DIRECTORY_DISCLOSURE,
  effectiveTier,
  getProvider,
  shouldShowLicense,
  type ProviderCategory,
} from "@/lib/directory";
import { breadcrumbSchema, graph, localBusinessSchema } from "@/lib/schema";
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

// Rendered on demand: the directory lives in the database and the owner edits
// it in admin, so prerendering every profile would serve stale listings.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, category, slug } = await params;
  const all = await loadProviders();
  const provider = getProvider(all, slug);
  if (!provider) return {};

  return {
    ...socialMetadata({
      title: `${provider.name} — ${category} in Buncombe County`,
      description: provider.bio ??
      `${provider.name} is listed in the AshevilleRE directory of independent ${category} businesses working in Buncombe County, NC.`,
      path: `/directory/${category}/${slug}`,
      locale,
    }),
    title: `${provider.name} — ${category} in Buncombe County`,
    description:
      provider.bio ??
      `${provider.name} is listed in the AshevilleRE directory of independent ${category} businesses working in Buncombe County, NC.`,
    alternates: {
      canonical: canonicalPath(`/directory/${category}/${slug}`, locale),
      languages: languageAlternates(`/directory/${category}/${slug}`),
    },
  };
}

export default async function ProviderProfilePage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category, slug } = await params;
  setRequestLocale(locale);

  if (!CATEGORIES.includes(category as ProviderCategory)) notFound();
  const cat = category as ProviderCategory;

  const t = await getTranslations("directory");
  const all = await loadProviders();
  const provider = getProvider(all, slug);

  if (!provider || provider.category !== cat) notFound();

  const tier = effectiveTier(provider);
  const label = t(`category.${cat}` as never);

  return (
    <>
      <JsonLd
        data={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Directory", path: "/directory" },
            { name: label, path: `/directory/${cat}` },
            { name: provider.name, path: `/directory/${cat}/${slug}` },
          ]),
          localBusinessSchema({
            name: provider.name,
            description: provider.bio ?? `${label} in Buncombe County, NC.`,
            path: `/directory/${cat}/${slug}`,
            category: cat,
            telephone: provider.phone,
            url: provider.website,
          }),
        ])}
      />
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <Link
          href={`/directory/${cat}`}
          className="font-mono text-[11px] text-river transition-colors hover:text-ink"
        >
          ← {label.toUpperCase()}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_340px] lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{label}</Badge>
              {tier === "spotlight" && <Badge tone="accent">{t("sponsored")}</Badge>}
              {tier === "featured" && <Badge tone="accent">{t("featured")}</Badge>}
            </div>

            <h1 className="mt-4 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
              {provider.name}
            </h1>
            {provider.brokerage && (
              <p className="mt-2 text-base text-secondary">{provider.brokerage}</p>
            )}

            {provider.bio && (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-secondary">
                {provider.bio}
              </p>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {provider.specialties && provider.specialties.length > 0 && (
                <div className="rounded-xl border border-line bg-surface p-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    {t("specialties")}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {provider.specialties.map((s) => (
                      <li key={s} className="text-sm leading-relaxed text-secondary">
                        · {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {provider.serviceAreas && provider.serviceAreas.length > 0 && (
                <div className="rounded-xl border border-line bg-surface p-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    {t("serviceAreas")}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {provider.serviceAreas.map((a) => (
                      <li key={a} className="text-sm leading-relaxed text-secondary">
                        · {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {shouldShowLicense(provider) && provider.licenseNumber && (
              <p className="mt-6 font-mono text-[11px] text-muted">
                {t("license")} {provider.licenseNumber} · VERIFY WITH THE NC
                LICENSING BOARD
              </p>
            )}

            <div className="mt-8 rounded-xl border border-line bg-surface p-5">
              <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                {t("contactHeading")}
              </p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {provider.phone && (
                  <li>
                    <a
                      href={`tel:${provider.phone.replace(/[^\d+]/g, "")}`}
                      className="text-river transition-colors hover:text-ink"
                    >
                      {provider.phone}
                    </a>
                  </li>
                )}
                {provider.website && (
                  <li>
                    <a
                      href={provider.website}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="text-river transition-colors hover:text-ink"
                    >
                      {t("website")} ↗
                    </a>
                  </li>
                )}
              </ul>
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                Contact details are provided by the business. Verify licensing
                and insurance directly.
              </p>
            </div>

            <div className="mt-8 max-w-3xl">
              <Disclosure>{DIRECTORY_DISCLOSURE}</Disclosure>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24">
            <LeadForm
              source="directory_profile"
              providerId={provider.slug}
              headingOverride={`Contact ${provider.name}`}
              compact
            />
          </aside>
        </div>
      </main>
    </>
  );
}
