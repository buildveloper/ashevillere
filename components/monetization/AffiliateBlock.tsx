import { getTranslations } from "next-intl/server";
import {
  AFFILIATE_REL,
  affiliateHref,
  programsForSurface,
  type PlacementSurface,
} from "@/lib/affiliates";
import { Badge, Disclosure } from "@/components/ui/primitives";

/**
 * AffiliateBlock — a labeled, contextual affiliate module.
 *
 * Three non-negotiables, all enforced here rather than at each call site:
 *   1. A visible "Affiliate" label.
 *   2. rel="sponsored nofollow noopener noreferrer".
 *   3. A one-line disclosure of the commission arrangement.
 *
 * Links route through /go/[slug] so the click is recorded server-side and the
 * destination stays editable in admin without a deploy.
 */
export default async function AffiliateBlock({
  surface,
  placement,
  limit = 2,
  className,
}: {
  surface: PlacementSurface;
  /** Stable identifier for attribution, e.g. "neighborhood-west-asheville". */
  placement: string;
  limit?: number;
  className?: string;
}) {
  const programs = programsForSurface(surface).slice(0, limit);
  if (programs.length === 0) return null;

  const t = await getTranslations("affiliate");

  return (
    <aside
      className={className}
      aria-label={t("label")}
    >
      <div className="rounded-xl border border-line bg-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            {t("label")}
          </p>
          <Badge tone="accent">{t("label")}</Badge>
        </div>

        <ul className="mt-4 space-y-4">
          {programs.map((program) => (
            <li key={program.slug}>
              <a
                href={affiliateHref(program.slug, placement)}
                rel={AFFILIATE_REL}
                target="_blank"
                className="group flex items-start justify-between gap-3"
              >
                <span>
                  <span className="block text-sm font-medium text-ink transition-colors group-hover:text-river">
                    {program.name}
                  </span>
                  {program.disclosure && (
                    <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                      {program.disclosure}
                    </span>
                  )}
                </span>
                <span aria-hidden="true" className="mt-0.5 shrink-0 text-muted">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>

        <Disclosure className="mt-4 border-t border-line pt-3">
          {t("disclosure")}
        </Disclosure>
      </div>
    </aside>
  );
}

/**
 * AffiliateModule — a longer, headed affiliate card for guides and
 * neighborhood pages where there is room to explain why the link is useful.
 */
export async function AffiliateModule({
  surface,
  placement,
  category,
}: {
  surface: PlacementSurface;
  placement: string;
  category: "insurance" | "mortgage" | "moving" | "strTools" | "warranty";
}) {
  const t = await getTranslations("affiliate");
  const program = programsForSurface(surface).find((p) =>
    category === "strTools" ? p.category === "str_tools" : p.category === category
  );
  if (!program) return null;

  return (
    <aside className="not-prose my-8">
      <div className="rounded-xl border border-contour/30 bg-surface p-6">
        <Badge tone="accent">{t("label")}</Badge>
        <h3 className="mt-3 font-display text-lg font-medium text-ink">
          {t(`${category}.heading`)}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-secondary">
          {t(`${category}.body`)}
        </p>
        <a
          href={affiliateHref(program.slug, placement)}
          rel={AFFILIATE_REL}
          target="_blank"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
        >
          {program.name}
          <span aria-hidden="true">↗</span>
        </a>
        <Disclosure className="mt-3">{t("disclosure")}</Disclosure>
      </div>
    </aside>
  );
}
