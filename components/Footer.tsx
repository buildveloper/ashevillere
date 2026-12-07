import Link from "@/i18n/navigation";
import NewsletterForm from "@/components/NewsletterForm";

/**
 * Footer — sources, methodology link, newsletter, and the required public-data
 * and affiliate disclaimers (AGENTS.md hard constraints).
 */
export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-lg font-medium text-ink">
            Asheville<span className="text-contour">RE</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary">
            Property truth for Buncombe County, NC — flood risk, STR
            eligibility, Helene recovery context, and school assignment from
            free public records.
          </p>
          <div className="mt-5 max-w-sm">
            <NewsletterForm />
          </div>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            Data sources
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
            About
          </p>
          <ul className="mt-4 space-y-2 text-sm text-secondary">
            <li>
              <Link href="/neighborhoods" className="transition-colors hover:text-ink">
                Neighborhoods
              </Link>
            </li>
            <li>
              <Link href="/guides" className="transition-colors hover:text-ink">
                Guides
              </Link>
            </li>
            <li>
              <Link href="/directory" className="transition-colors hover:text-ink">
                Directory
              </Link>
            </li>
            <li>
              <Link href="/methodology" className="transition-colors hover:text-ink">
                Methodology &amp; sources
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-ink">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition-colors hover:text-ink">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="transition-colors hover:text-ink">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="transition-colors hover:text-ink">
                Terms
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto w-full max-w-6xl px-6 py-6">
          <p className="max-w-3xl text-xs leading-relaxed text-muted">
            Disclaimer: AshevilleRE is an independent, unofficial tool that
            surfaces public records from FEMA, Buncombe County, the State of
            North Carolina, and the U.S. Census Bureau. Data is provided “as
            is” for informational purposes and may not reflect the most recent
            official determinations. Always verify with the cited official
            sources before making decisions about a property. Nothing here is
            legal, insurance, or financial advice.
          </p>
          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted">
            AshevilleRE is not a real estate brokerage and does not list, sell,
            or negotiate property. Some outbound links are affiliate links and
            some placements are paid; both are labeled where they appear.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] text-muted">
              © {new Date().getFullYear()} AshevilleRE · Buncombe County, NC ·
              Built on free public data
            </p>
            <Link
              href="/partnership"
              className="font-mono text-[10px] text-muted transition-colors hover:text-ink"
            >
              Partnership &amp; acquisition inquiries
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
