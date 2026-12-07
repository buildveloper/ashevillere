/**
 * Placement logic — pure, unit-tested.
 *
 * A placement is a flat-fee visibility slot (NC G.S. 93A-2(a) /
 * 93A-6(a)(9) context in lib/monetization-schema.ts): it is never tied to a
 * lead, referral, or outcome. Rendering code must always label placements as
 * paid, and only active windows may render.
 */

export type SponsorTier = "spotlight" | "featured" | "directory";

export interface SponsorRow {
  id: string;
  name: string;
  tier: SponsorTier;
  tagline?: string | null;
  url?: string | null;
  providerId?: string | null;
  /** Inclusive ISO date window (YYYY-MM-DD). */
  activeFrom: string;
  activeTo: string;
  priceCents?: number;
}

const TIER_RANK: Record<SponsorTier, number> = {
  spotlight: 0,
  featured: 1,
  directory: 2,
};

/** ISO date (YYYY-MM-DD) for a Date, in UTC. */
function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Sponsors whose placement window includes `now`, highest tier first.
 * A window is inclusive on both ends.
 */
export function activeSponsors(
  rows: SponsorRow[],
  now: Date = new Date()
): SponsorRow[] {
  const today = isoDay(now);
  return rows
    .filter((s) => s.activeFrom <= today && today <= s.activeTo)
    .sort(
      (a, b) =>
        TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.name.localeCompare(b.name)
    );
}

export function isTierActive(row: SponsorRow, now: Date = new Date()): boolean {
  return activeSponsors([row], now).length === 1;
}

/** Placements whose window ends within `days` days from `now`, soonest first. */
export function expiringSoon(
  rows: SponsorRow[],
  days = 30,
  now: Date = new Date()
): SponsorRow[] {
  const today = isoDay(now);
  const horizon = isoDay(new Date(now.getTime() + days * 86_400_000));
  return rows
    .filter((s) => s.activeTo >= today && s.activeTo <= horizon)
    .sort((a, b) => a.activeTo.localeCompare(b.activeTo));
}

/**
 * Booked flat-fee revenue for placements active in the window containing
 * `now`. This is the revenue number the admin dashboard reports: it sums
 * agreed placement fees, not leads, and never attributes money to an inquiry.
 */
export function bookedRevenueCents(
  rows: SponsorRow[],
  now: Date = new Date()
): number {
  return activeSponsors(rows, now).reduce(
    (sum, s) => sum + Math.max(0, s.priceCents ?? 0),
    0
  );
}

/** Split active placements into the tiers that render differently. */
export function groupByTier(rows: SponsorRow[]): {
  spotlight: SponsorRow[];
  featured: SponsorRow[];
  directory: SponsorRow[];
} {
  return {
    spotlight: rows.filter((s) => s.tier === "spotlight"),
    featured: rows.filter((s) => s.tier === "featured"),
    directory: rows.filter((s) => s.tier === "directory"),
  };
}
