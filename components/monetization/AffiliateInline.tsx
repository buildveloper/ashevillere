"use client";

import { useTranslations } from "next-intl";
import {
  AFFILIATE_REL,
  affiliateHref,
  programsForSurface,
  type PlacementSurface,
} from "@/lib/affiliates";

/**
 * Client-side affiliate block.
 *
 * The server-rendered AffiliateBlock cannot be used inside the lookup result
 * because the panels only appear after a client-side search. This variant reads
 * the same pure program registry and renders the same mandatory label and
 * sponsored rel attribute, so the disclosure requirements are identical.
 */
export default function AffiliateInline({
  surface,
  placement,
  limit = 2,
  className,
}: {
  surface: PlacementSurface;
  placement: string;
  limit?: number;
  className?: string;
}) {
  const t = useTranslations("affiliate");
  const programs = programsForSurface(surface).slice(0, limit);
  if (programs.length === 0) return null;

  return (
    <aside
      className={`rounded-xl border border-line bg-surface p-5 ${className ?? ""}`}
      aria-label={t("label")}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
          {t("label")}
        </p>
        <span className="rounded-full border border-contour/40 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-contour uppercase">
          {t("label")}
        </span>
      </div>
      <ul className="mt-3 space-y-3">
        {programs.map((program) => (
          <li key={program.slug}>
            <a
              href={affiliateHref(program.slug, placement)}
              rel={AFFILIATE_REL}
              target="_blank"
              className="group flex items-start justify-between gap-3"
            >
              <span className="text-sm font-medium text-ink transition-colors group-hover:text-river">
                {program.name}
              </span>
              <span aria-hidden="true" className="mt-0.5 shrink-0 text-muted">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
        {t("disclosure")}
      </p>
    </aside>
  );
}
