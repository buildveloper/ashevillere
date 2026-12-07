/**
 * Admin analytics rollups — pure, unit-tested.
 *
 * This module never imports the database. The admin pages query Drizzle and
 * pass plain rows in, exactly like lib/market-intel.ts. That keeps the
 * aggregation logic testable without a fixture database and keeps the public
 * request path from ever importing it.
 *
 * Honesty rule, same as the lookup panels: a metric that cannot be computed
 * from real rows is reported as unavailable, never estimated. Every figure
 * here is a count or a sum of rows that actually exist.
 */

export type LeadSource =
  | "address_result"
  | "neighborhood"
  | "guide"
  | "directory_profile"
  | "footer_contact"
  | "insurance_quote"
  | "moving_help"
  | "partnership";

export type LeadStatus = "new" | "routed" | "contacted" | "closed";

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  address_result: "Address result",
  neighborhood: "Neighborhood page",
  guide: "Guide",
  directory_profile: "Directory profile",
  footer_contact: "Footer contact",
  insurance_quote: "Insurance quote",
  moving_help: "Moving help",
  partnership: "Partnership",
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  routed: "Routed",
  contacted: "Contacted",
  closed: "Closed",
};

export const PLACEMENT_SURFACE_LABELS: Record<string, string> = {
  hero: "Hero",
  result: "Lookup result",
  neighborhood: "Neighborhood",
  guide: "Guide",
  directory: "Directory",
  footer: "Footer",
};

/* ------------------------------------------------------------------ */
/* Shapes                                                              */
/* ------------------------------------------------------------------ */

export interface LeadRow {
  createdAt: Date;
  source: string;
  status: string;
  providerId?: string | null;
}

export interface ClickRow {
  createdAt: Date;
  /** Program slug — resolved by the caller from the join. */
  programSlug: string;
  placement: string | null;
}

export interface PlacementRow {
  name: string;
  tier: string;
  activeFrom: string;
  activeTo: string;
  priceCents: number;
}

export interface SubscriberRow {
  createdAt: Date;
  confirmedAt: Date | null;
  source: string | null;
}

export interface Counted<K extends string = string> {
  key: K;
  count: number;
}

export interface WindowComparison {
  windowDays: number;
  current: number;
  previous: number;
  delta: number;
  /** Percentage change vs the prior window; null when the prior window is 0. */
  changePct: number | null;
}

/** Everything the admin overview renders, computed from real rows. */
export interface RevenueSnapshot {
  windowDays: number;
  leads: WindowComparison;
  clicks: WindowComparison;
  /** Confirmed-subscriber change over the window. */
  subscriberTrend: WindowComparison;
  leadsBySource: Counted<LeadSource>[];
  leadsByStatus: Counted<LeadStatus>[];
  clicksByProgram: Counted[];
  clicksByPlacement: Counted[];
  placements: {
    active: number;
    expiringIn30: number;
    bookedRevenueCents: number;
  };
  subscribers: {
    confirmed: number;
    pending: number;
    total: number;
  };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const DAY_MS = 86_400_000;

function sinceDays(now: Date, days: number): Date {
  return new Date(now.getTime() - days * DAY_MS);
}

function countBy<K extends string>(
  rows: Array<Record<string, unknown>>,
  pick: (row: Record<string, unknown>) => K | null | undefined,
  order?: readonly K[]
): Counted<K>[] {
  const map = new Map<K, number>();
  for (const row of rows) {
    const key = pick(row);
    if (!key) continue;
    // When a fixed vocabulary is supplied, only count values in it. An
    // unrecognized value (schema drift, a bad manual insert) still counted in
    // the window total, so the mismatch is visible — but it never renders as
    // an unlabeled bucket in the breakdown.
    if (order && !order.includes(key)) continue;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  const entries = [...map.entries()].map(([key, count]) => ({ key, count }));
  entries.sort((a, b) => {
    if (order) {
      const ai = order.indexOf(a.key);
      const bi = order.indexOf(b.key);
      if (ai !== bi) return ai - bi;
    }
    return b.count - a.count || String(a.key).localeCompare(String(b.key));
  });
  return entries;
}

/**
 * Compare a count in the current window against the equal-length window
 * immediately before it. `changePct` is null rather than Infinity when there
 * was no prior activity — a dashboard that shows "+∞%" is a dashboard nobody
 * trusts.
 */
export function compareWindows(
  current: number,
  previous: number,
  windowDays: number
): WindowComparison {
  const delta = current - previous;
  const changePct =
    previous === 0 ? null : Math.round((delta / previous) * 1000) / 10;
  return { windowDays, current, previous, delta, changePct };
}

/* ------------------------------------------------------------------ */
/* Rollups                                                             */
/* ------------------------------------------------------------------ */

export function leadRollup(
  rows: LeadRow[],
  now: Date,
  windowDays = 30
): {
  comparison: WindowComparison;
  bySource: Counted<LeadSource>[];
  byStatus: Counted<LeadStatus>[];
  total: number;
} {
  const cutoff = sinceDays(now, windowDays);
  const prevCutoff = sinceDays(now, windowDays * 2);

  const current = rows.filter((r) => r.createdAt >= cutoff);
  const previous = rows.filter(
    (r) => r.createdAt >= prevCutoff && r.createdAt < cutoff
  );

  return {
    comparison: compareWindows(current.length, previous.length, windowDays),
    bySource: countBy<LeadSource>(
      current as unknown as Array<Record<string, unknown>>,
      (r) => r.source as LeadSource,
      Object.keys(LEAD_SOURCE_LABELS) as LeadSource[]
    ),
    byStatus: countBy<LeadStatus>(
      current as unknown as Array<Record<string, unknown>>,
      (r) => r.status as LeadStatus,
      Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]
    ),
    total: rows.length,
  };
}

export function clickRollup(
  rows: ClickRow[],
  now: Date,
  windowDays = 30
): {
  comparison: WindowComparison;
  byProgram: Counted[];
  byPlacement: Counted[];
  total: number;
} {
  const cutoff = sinceDays(now, windowDays);
  const prevCutoff = sinceDays(now, windowDays * 2);

  const current = rows.filter((r) => r.createdAt >= cutoff);
  const previous = rows.filter(
    (r) => r.createdAt >= prevCutoff && r.createdAt < cutoff
  );

  return {
    comparison: compareWindows(current.length, previous.length, windowDays),
    byProgram: countBy(
      current as unknown as Array<Record<string, unknown>>,
      (r) => r.programSlug as string
    ),
    byPlacement: countBy(
      current as unknown as Array<Record<string, unknown>>,
      (r) => (r.placement as string) || "unknown"
    ),
    total: rows.length,
  };
}

export function subscriberRollup(
  rows: SubscriberRow[],
  now: Date,
  windowDays = 30
): {
  comparison: WindowComparison;
  confirmed: number;
  pending: number;
  total: number;
} {
  const cutoff = sinceDays(now, windowDays);
  const prevCutoff = sinceDays(now, windowDays * 2);

  const current = rows.filter((r) => r.confirmedAt && r.confirmedAt >= cutoff);
  const previous = rows.filter(
    (r) => r.confirmedAt && r.confirmedAt >= prevCutoff && r.confirmedAt < cutoff
  );

  return {
    comparison: compareWindows(current.length, previous.length, windowDays),
    confirmed: rows.filter((r) => r.confirmedAt !== null).length,
    pending: rows.filter((r) => r.confirmedAt === null).length,
    total: rows.length,
  };
}

/**
 * Placement inventory. Booked revenue is the sum of agreed flat fees for
 * placements whose window contains today — the number a buyer evaluates.
 */
export function placementRollup(
  rows: PlacementRow[],
  now: Date
): {
  active: number;
  expiringIn30: number;
  bookedRevenueCents: number;
  byTier: Counted[];
} {
  const today = now.toISOString().slice(0, 10);
  const horizon = new Date(now.getTime() + 30 * DAY_MS)
    .toISOString()
    .slice(0, 10);

  const active = rows.filter((r) => r.activeFrom <= today && today <= r.activeTo);
  const expiring = active.filter((r) => r.activeTo <= horizon);

  return {
    active: active.length,
    expiringIn30: expiring.length,
    bookedRevenueCents: active.reduce(
      (sum, r) => sum + Math.max(0, r.priceCents),
      0
    ),
    byTier: countBy(
      active as unknown as Array<Record<string, unknown>>,
      (r) => r.tier as string
    ),
  };
}

/** The complete admin overview, from one set of rows. */
export function revenueSnapshot(
  input: {
    leads: LeadRow[];
    clicks: ClickRow[];
    placements: PlacementRow[];
    subscribers: SubscriberRow[];
  },
  now: Date = new Date(),
  windowDays = 30
): RevenueSnapshot {
  const leads = leadRollup(input.leads, now, windowDays);
  const clicks = clickRollup(input.clicks, now, windowDays);
  const subs = subscriberRollup(input.subscribers, now, windowDays);
  const placements = placementRollup(input.placements, now);

  return {
    windowDays,
    leads: leads.comparison,
    clicks: clicks.comparison,
    subscriberTrend: subs.comparison,
    leadsBySource: leads.bySource,
    leadsByStatus: leads.byStatus,
    clicksByProgram: clicks.byProgram,
    clicksByPlacement: clicks.byPlacement,
    placements: {
      active: placements.active,
      expiringIn30: placements.expiringIn30,
      bookedRevenueCents: placements.bookedRevenueCents,
    },
    subscribers: {
      confirmed: subs.confirmed,
      pending: subs.pending,
      total: subs.total,
    },
  };
}
