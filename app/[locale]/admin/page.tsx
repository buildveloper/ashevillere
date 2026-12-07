import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/i18n/navigation";
import { db } from "@/db";
import {
  affiliateClicks,
  affiliatePrograms,
  leads,
  lookupEvents,
  newsletterSubscribers,
  sponsors,
} from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAdmin } from "@/lib/admin-auth";
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  PLACEMENT_SURFACE_LABELS,
  clickRollup,
  leadRollup,
  placementRollup,
  subscriberRollup,
  type ClickRow,
  type LeadRow,
  type PlacementRow,
  type SubscriberRow,
} from "@/lib/analytics";
import { rollupLookupRows } from "@/lib/market-intel";
import { usdFromCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — AshevilleRE",
  robots: { index: false, follow: false },
};

const DAY_MS = 86_400_000;

/**
 * Admin overview.
 *
 * Every number on this page is a count or a sum of rows that actually exist in
 * the database. Nothing is estimated, extrapolated, or placeholder-filled: a
 * buyer evaluating this site needs figures they can reconcile against the CSV
 * exports, not a dashboard that looks impressive and cannot be audited.
 */
export default async function AdminPage() {
  const admin = await getAdmin();
  if (!admin) {
    // Not found rather than a login redirect: an authenticated stranger should
    // not learn that this route exists.
    notFound();
  }

  const now = new Date();
  const cutoff = new Date(now.getTime() - 30 * DAY_MS);
  const prevCutoff = new Date(now.getTime() - 60 * DAY_MS);

  // Pull the working sets once; the rollups are pure functions over them.
  const [leadRows, clickRows, placementRows, subscriberRows, recentLeads] =
    await Promise.all([
      db.select().from(leads).orderBy(desc(leads.createdAt)),
      db
        .select({
          createdAt: affiliateClicks.createdAt,
          placement: affiliateClicks.placement,
          programId: affiliateClicks.programId,
          programSlug: affiliatePrograms.slug,
        })
        .from(affiliateClicks)
        .leftJoin(
          affiliatePrograms,
          eq(affiliateClicks.programId, affiliatePrograms.id)
        )
        .orderBy(desc(affiliateClicks.createdAt)),
      db.select().from(sponsors),
      db.select().from(newsletterSubscribers),
      db.select().from(leads).orderBy(desc(leads.createdAt)).limit(10),
    ]);

  const leadInput: LeadRow[] = leadRows.map((r) => ({
    createdAt: r.createdAt,
    source: r.source,
    status: r.status,
    providerId: r.providerId,
  }));

  const clickInput: ClickRow[] = clickRows.map((r) => ({
    createdAt: r.createdAt,
    programSlug: r.programSlug ?? r.programId,
    placement: r.placement,
  }));

  const placementInput: PlacementRow[] = placementRows.map((r) => ({
    name: r.name,
    tier: r.tier,
    activeFrom: r.activeFrom,
    activeTo: r.activeTo,
    priceCents: r.priceCents,
  }));

  const subscriberInput: SubscriberRow[] = subscriberRows.map((r) => ({
    createdAt: r.createdAt,
    confirmedAt: r.confirmedAt,
    source: r.source,
  }));

  const leadStats = leadRollup(leadInput, now, 30);
  const clickStats = clickRollup(clickInput, now, 30);
  const placementStats = placementRollup(placementInput, now);
  const subscriberStats = subscriberRollup(subscriberInput, now, 30);

  // Lookup volume reuses the same rollup the old Pro dashboard used.
  let lookupTotal = 0;
  let lookupZips = 0;
  try {
    const lookupRows = await db.select().from(lookupEvents);
    const recent = lookupRows.filter((r) => r.createdAt >= cutoff);
    const prior = lookupRows.filter(
      (r) => r.createdAt >= prevCutoff && r.createdAt < cutoff
    );
    const rollup = rollupLookupRows(
      recent.map((r) => ({
        zip: r.zip,
        createdAt: r.createdAt,
        flood: r.flood,
        str: r.str,
        recovery: r.recovery,
        floodZone: r.floodZone,
        strJurisdiction: r.strJurisdiction,
      })),
      prior.map((r) => ({
        zip: r.zip,
        createdAt: r.createdAt,
        flood: r.flood,
        str: r.str,
        recovery: r.recovery,
        floodZone: r.floodZone,
        strJurisdiction: r.strJurisdiction,
      })),
      30
    );
    lookupTotal = rollup.totalLookups;
    lookupZips = rollup.distinctZips;
  } catch (err) {
    console.error("[admin] lookup rollup unavailable:", err);
  }

  const cards = [
    {
      label: "Leads (30d)",
      value: String(leadStats.comparison.current),
      sub:
        leadStats.comparison.changePct === null
          ? "no prior-period activity"
          : `${leadStats.comparison.changePct > 0 ? "+" : ""}${leadStats.comparison.changePct}% vs prior 30d`,
      tone: "text-ink",
    },
    {
      label: "Affiliate clicks (30d)",
      value: String(clickStats.comparison.current),
      sub:
        clickStats.comparison.changePct === null
          ? "no prior-period activity"
          : `${clickStats.comparison.changePct > 0 ? "+" : ""}${clickStats.comparison.changePct}% vs prior 30d`,
      tone: "text-ink",
    },
    {
      label: "Booked placements",
      value: usdFromCents(placementStats.bookedRevenueCents),
      sub: `${placementStats.active} active · ${placementStats.expiringIn30} expiring within 30d`,
      tone: "text-contour",
    },
    {
      label: "Newsletter",
      value: String(subscriberStats.confirmed),
      sub: `${subscriberStats.pending} pending confirmation`,
      tone: "text-ink",
    },
    {
      label: "Lookups (30d)",
      value: String(lookupTotal),
      sub: `${lookupZips} distinct ZIPs`,
      tone: "text-ink",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            Admin · {admin.email}
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-tight text-ink">
            Revenue and demand.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary">
            Every figure is a count or sum of rows in the database. Export any
            of it as CSV to reconcile.
          </p>
        </div>
        <Link
          href="/admin/reports"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors hover:bg-brand-hover"
        >
          Reports &amp; exports
        </Link>
      </div>

      {/* ── KPI cards ───────────────────────────────────────────────── */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-line bg-surface p-5">
            <p className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
              {card.label}
            </p>
            <p className={`mt-2 font-display text-3xl font-medium ${card.tone}`}>
              {card.value}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* ── Leads by source ──────────────────────────────────────── */}
        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-ink">
            Leads by source (30d)
          </h2>
          {leadStats.bySource.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No leads in this window.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {leadStats.bySource.map((s) => (
                <li
                  key={s.key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-secondary">
                    {LEAD_SOURCE_LABELS[s.key] ?? s.key}
                  </span>
                  <span className="font-mono text-ink">{s.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ── Clicks by placement ──────────────────────────────────── */}
        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-ink">
            Clicks by placement (30d)
          </h2>
          {clickStats.byPlacement.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No affiliate clicks in this window.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {clickStats.byPlacement.map((c) => (
                <li
                  key={c.key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-secondary">
                    {PLACEMENT_SURFACE_LABELS[c.key] ?? c.key}
                  </span>
                  <span className="font-mono text-ink">{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ── Clicks by program ────────────────────────────────────── */}
        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-ink">
            Top affiliate programs (30d)
          </h2>
          {clickStats.byProgram.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No affiliate clicks in this window.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {clickStats.byProgram.slice(0, 6).map((c) => (
                <li
                  key={c.key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="font-mono text-xs text-secondary">{c.key}</span>
                  <span className="font-mono text-ink">{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* ── Lead pipeline ────────────────────────────────────────── */}
        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-medium text-ink">
            Lead pipeline (30d)
          </h2>
          <ul className="mt-4 space-y-2">
            {leadStats.byStatus.length === 0 ? (
              <li className="text-sm text-muted">No leads in this window.</li>
            ) : (
              leadStats.byStatus.map((s) => (
                <li
                  key={s.key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-secondary">
                    {LEAD_STATUS_LABELS[s.key] ?? s.key}
                  </span>
                  <span className="font-mono text-ink">{s.count}</span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      {/* ── Recent leads ─────────────────────────────────────────────── */}
      <section className="mt-10 rounded-xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-medium text-ink">Recent leads</h2>
          <Link
            href="/admin/leads"
            className="text-sm font-medium text-river transition-colors hover:text-ink"
          >
            All leads →
          </Link>
        </div>
        {recentLeads.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No leads yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  {["When", "Email", "Source", "Address", "Status"].map((h) => (
                    <th
                      key={h}
                      className="whitespace-nowrap px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-muted uppercase"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentLeads.map((l) => (
                  <tr key={l.id} className="border-b border-line last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-muted">
                      {l.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                    </td>
                    <td className="px-3 py-2 text-ink">{l.email}</td>
                    <td className="px-3 py-2 text-secondary">
                      {LEAD_SOURCE_LABELS[l.source as keyof typeof LEAD_SOURCE_LABELS] ??
                        l.source}
                    </td>
                    <td className="max-w-[240px] truncate px-3 py-2 text-secondary">
                      {l.address ?? "—"}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-secondary">
                      {l.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-10 rounded-xl border border-dashed border-line bg-surface p-6">
        <h2 className="font-display text-lg font-medium text-ink">What this proves</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
          Leads, clicks, and placements are recorded independently of any
          analytics vendor, so they survive a change of platform and can be
          audited row by row. Booked placement revenue is the sum of agreed flat
          fees for windows containing today — it is not a per-lead figure,
          because compensation tied to a referral is prohibited for an
          unlicensed party under NC G.S. 93A.
        </p>
      </section>
    </main>
  );
}
