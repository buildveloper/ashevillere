import Link from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import NewsletterForm from "@/components/NewsletterForm";

/**
 * Footer — sources, methodology link, newsletter, and the required public-data
 * and affiliate disclaimers (AGENTS.md hard constraints).
 *
 * Server component: translations resolve per request from the active locale,
 * so the Spanish footer no longer falls back to the English copy.
 */
export default async function Footer() {
  const t = await getTranslations("footer");
  const tn = await getTranslations("nav");

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-lg font-medium text-ink">
            Asheville<span className="text-contour">RE</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary">
            {t("tagline")}
          </p>
          <div className="mt-5 max-w-sm">
            <NewsletterForm />
          </div>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            {t("sourcesHeading")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-secondary">
            <li>
              <a
                href="https://www.fema.gov/flood-maps/national-flood-hazard-layer"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-ink"
              >
                FEMA National Flood Hazard Layer
              </a>
            </li>
            <li>
              <a
                href="https://gis.buncombecounty.org"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-ink"
              >
                Buncombe County GIS
              </a>
            </li>
            <li>
              <a
                href="https://fris.nc.gov"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-ink"
              >
                NC Flood Risk Information System
              </a>
            </li>
            <li>
              <a
                href="https://geocoding.geo.census.gov"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-ink"
              >
                U.S. Census Geocoder
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            {t("aboutHeading")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-secondary">
            <li>
              <Link href="/neighborhoods" className="transition-colors hover:text-ink">
                {tn("neighborhoods")}
              </Link>
            </li>
            <li>
              <Link href="/guides" className="transition-colors hover:text-ink">
                {tn("guides")}
              </Link>
            </li>
            <li>
              <Link href="/directory" className="transition-colors hover:text-ink">
                {tn("directory")}
              </Link>
            </li>
            <li>
              <Link href="/methodology" className="transition-colors hover:text-ink">
                {t("methodology")}
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-ink">
                {t("about")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition-colors hover:text-ink">
                {t("contact")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="transition-colors hover:text-ink">
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="transition-colors hover:text-ink">
                {t("terms")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto w-full max-w-6xl px-6 py-6">
          <p className="max-w-3xl text-xs leading-relaxed text-muted">
            {t("disclaimer")}
          </p>
          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted">
            {t("notBrokerage")} {t("affiliateDisclosure")}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] text-muted">
              © {new Date().getFullYear()} AshevilleRE · {t("rights")}
            </p>
            <Link
              href="/partnership"
              className="font-mono text-[10px] text-muted transition-colors hover:text-ink"
            >
              {t("partnership")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
