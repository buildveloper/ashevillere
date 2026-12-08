/**
 * Indexable property-page registry.
 *
 * Property pages at /property/[slug] exist for every address the county can
 * resolve, but only entries listed here are submitted in sitemap.xml. The page
 * itself is the indexability gate: a page is indexable only when the live
 * lookup returns real data for all four panels (see the route file). This list
 * is therefore about *discovery*, not correctness — it is the set of
 * addresses the operator has chosen to publish.
 *
 * It ships empty on purpose. Every entry asserts a specific real address that
 * resolves to a real Buncombe County parcel, and that has to be verified
 * against the county's records before it is written down — an invented street
 * address would be exactly the fabricated-data failure this project forbids.
 * The verification runbook is in docs/OPERATIONS.md.
 */

export interface PropertyEntry {
  /** URL slug, e.g. "48-griffing-blvd-asheville-nc". */
  slug: string;
  /** The address exactly as submitted to the geocoder. */
  address: string;
  /** ISO date the operator confirmed this address against the county record. */
  verifiedOn: string;
  /** The official page used to confirm it. */
  officialSourceUrl: string;
}

export const PROPERTIES: PropertyEntry[] = [];

/** Look up a curated property by slug. */
export function getProperty(slug: string): PropertyEntry | undefined {
  return PROPERTIES.find((p) => p.slug === slug);
}

/**
 * Turn a property slug back into an address string for the geocoder.
 *
 * Slugs are hyphen-separated and carry no punctuation, so this is lossy by
 * construction ("O'Henry Ave" and "O Henry Ave" collapse to the same slug).
 * That is acceptable because the county resolver is the authority: a slug that
 * does not correspond to a real parcel simply fails to match and the page says
 * so. It can mis-resolve only between two addresses that differ solely in
 * punctuation, which do not describe different properties.
 */
export function addressFromSlug(slug: string): string {
  return decodeURIComponent(slug).replace(/-/g, " ").trim();
}

/** Build the canonical slug for an address. */
export function slugifyAddress(address: string): string {
  return address
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
