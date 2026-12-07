/**
 * Directory logic — pure, unit-tested.
 *
 * Ordering rule: an active paid tier sorts above free listings, and within a
 * tier the order is alphabetical. Expired paid tiers are treated exactly like
 * free listings, because a placement that has run out is not a placement.
 *
 * Hidden and pending providers never render. That is a fail-closed choice:
 * showing a listing the owner has not approved is worse than showing nothing.
 */

export type ProviderCategory =
  | "agent"
  | "inspector"
  | "insurer"
  | "lender"
  | "attorney"
  | "title"
  | "mover"
  | "contractor";

export type ProviderTier = "free" | "featured" | "spotlight";
export type ProviderStatus = "active" | "pending" | "hidden";

export interface Provider {
  slug: string;
  name: string;
  category: ProviderCategory;
  brokerage?: string | null;
  licenseNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  photoUrl?: string | null;
  bio?: string | null;
  specialties?: string[] | null;
  serviceAreas?: string[] | null;
  tier: ProviderTier;
  /** ISO date after which the paid tier lapses. Null means no expiry. */
  featuredUntil?: string | null;
  status: ProviderStatus;
}

/** A paid tier counts only while its window is open. */
export function isFeaturedActive(
  provider: Provider,
  now: Date = new Date()
): boolean {
  if (provider.tier === "free") return false;
  if (!provider.featuredUntil) return true;
  return provider.featuredUntil >= now.toISOString().slice(0, 10);
}

/** The tier that should actually be rendered right now. */
export function effectiveTier(
  provider: Provider,
  now: Date = new Date()
): ProviderTier {
  return isFeaturedActive(provider, now) ? provider.tier : "free";
}

const TIER_RANK: Record<ProviderTier, number> = {
  spotlight: 0,
  featured: 1,
  free: 2,
};

/**
 * Sort for display: active paid tier first, then alphabetical. Deliberately
 * does not sort by any quality signal, because none is measured — implying a
 * ranking that does not exist would be a fabricated claim.
 */
export function sortProviders(providers: Provider[], now: Date = new Date()): Provider[] {
  return [...providers].sort((a, b) => {
    const rankDiff = TIER_RANK[effectiveTier(a, now)] - TIER_RANK[effectiveTier(b, now)];
    if (rankDiff !== 0) return rankDiff;
    return a.name.localeCompare(b.name);
  });
}

/** Providers that may be shown at all. */
export function visibleProviders(providers: Provider[]): Provider[] {
  return providers.filter((p) => p.status === "active");
}

/** Visible providers in a category, in display order. */
export function providersInCategory(
  providers: Provider[],
  category: ProviderCategory,
  now: Date = new Date()
): Provider[] {
  return sortProviders(
    visibleProviders(providers).filter((p) => p.category === category),
    now
  );
}

/** Lookup by slug, respecting visibility. */
export function getProvider(
  providers: Provider[],
  slug: string
): Provider | undefined {
  return visibleProviders(providers).find((p) => p.slug === slug);
}

/** Whether a category has any visible provider. */
export function categoryHasProviders(
  providers: Provider[],
  category: ProviderCategory
): boolean {
  return visibleProviders(providers).some((p) => p.category === category);
}

/**
 * The mandatory directory disclosure. Rendered on every directory page and
 * profile — AshevilleRE is not a brokerage and takes no transaction-linked
 * compensation.
 */
export const DIRECTORY_DISCLOSURE =
  "AshevilleRE is not a real estate brokerage. We do not list properties, represent buyers or sellers, or negotiate transactions. This directory lists independent businesses, and paid positions are flat fees for visibility — never a fee per lead or per transaction.";

/**
 * Agents must display their NC license number. It is both a trust signal and
 * the honest way to present a licensed professional.
 */
export function shouldShowLicense(provider: Provider): boolean {
  return Boolean(provider.licenseNumber) &&
    (provider.category === "agent" ||
      provider.category === "inspector" ||
      provider.category === "attorney");
}

/** Parse the JSON-encoded specialty/area columns without throwing. */
export function parseList(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === "string");
  } catch {
    return [];
  }
}
