"use client";

import { useCallback, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "@/i18n/navigation";
import SearchPanel from "./SearchPanel";
import ResultsStage from "./ResultsStage";
import ResultsSkeleton from "./ResultsSkeleton";
import AffiliateInline from "@/components/monetization/AffiliateInline";
import LeadForm from "./LeadForm";
import type { GeocodeResult } from "@/lib/geocode";

/** Neighborhood hints keyed by ZIP. Ambiguous ZIPs intentionally omitted. */
const ZIP_HINTS: Record<string, { slug: string; name: string }> = {
  "28711": { slug: "black-mountain", name: "Black Mountain" },
  "28787": { slug: "weaverville", name: "Weaverville" },
  "28778": { slug: "swannanoa", name: "Swannanoa" },
  "28730": { slug: "fairview", name: "Fairview" },
  "28704": { slug: "arden", name: "Arden" },
  "28715": { slug: "enka-candler", name: "Enka-Candler" },
};

function resultFromParams(
  lat: string | null,
  lon: string | null,
  searchParams: URLSearchParams
): GeocodeResult | null {
  if (!lat || !lon) return null;
  const nLat = Number(lat);
  const nLon = Number(lon);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLon)) return null;
  return {
    status: "in-scope",
    matchedAddress: searchParams.get("address") ?? "Address",
    latitude: nLat,
    longitude: nLon,
    zip: searchParams.get("zip") ?? undefined,
  };
}

/**
 * The full lookup experience for /lookup.
 *
 * This is a deep-linkable version of the homepage tool: it restores from
 * ?address&lat&lon&zip, keeps the URL shareable, and renders the contextual
 * affiliate and lead surfaces beneath the panels once real results exist.
 */
export default function LookupExperience() {
  const t = useTranslations("lookup");
  const searchParams = useSearchParams();

  const [result, setResult] = useState<GeocodeResult | null>(() =>
    resultFromParams(
      searchParams.get("lat"),
      searchParams.get("lon"),
      new URLSearchParams(searchParams.toString())
    )
  );
  const [searching, setSearching] = useState(false);

  const handleInScope = useCallback((next: GeocodeResult) => {
    setResult(next);
    const params = new URLSearchParams();
    params.set("address", next.matchedAddress ?? "");
    if (next.latitude) params.set("lat", next.latitude.toFixed(5));
    if (next.longitude) params.set("lon", next.longitude.toFixed(5));
    if (next.zip) params.set("zip", next.zip);
    window.history.replaceState(null, "", `/lookup?${params.toString()}`);
  }, []);

  const neighborhood = useMemo(
    () => (result?.zip ? ZIP_HINTS[result.zip] : undefined),
    [result?.zip]
  );

  return (
    <div>
      <SearchPanel onInScope={handleInScope} onSearchState={setSearching} />

      {result ? (
        <div id="results" className="mt-12 scroll-mt-24">
          <ResultsStage result={result} />

          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
            <div className="space-y-6">
              {neighborhood && (
                <div className="rounded-xl border border-river/30 bg-surface p-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-river uppercase">
                    {t("addressLocated")}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">
                    This address is in{" "}
                    <span className="font-medium text-ink">{neighborhood.name}</span>.
                    The neighborhood guide covers housing stock, walkability,
                    and the rules that apply to the area.
                  </p>
                  <Link
                    href={`/neighborhoods/${neighborhood.slug}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
                  >
                    {t("seeNeighborhood")} →
                  </Link>
                </div>
              )}

              <LeadForm
                source="address_result"
                address={result.matchedAddress}
                headingOverride={t("trackHeading")}
                compact
              />
            </div>

            <aside className="space-y-4">
              <AffiliateInline surface="result" placement="lookup" limit={2} />
            </aside>
          </div>
        </div>
      ) : searching ? (
        <div id="results" className="mt-12 scroll-mt-24" aria-hidden="true">
          <ResultsSkeleton />
        </div>
      ) : null}
    </div>
  );
}
