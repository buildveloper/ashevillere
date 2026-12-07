import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  affiliateClicks,
  affiliatePrograms,
  leads,
  newsletterSubscribers,
  sponsors,
} from "@/db/schema";
import { getAdmin } from "@/lib/admin-auth";
import {
  clickRollup,
  leadRollup,
  placementRollup,
  subscriberRollup,
  type ClickRow,
  type LeadRow,
  type PlacementRow,
  type SubscriberRow,
} from "@/lib/analytics";
import { REPORT_DATASETS, type ReportDataset } from "@/lib/reports";
import { usdFromCents } from "@/lib/utils";
import Link from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reports — AshevilleRE admin",
  robots: { index: false, follow: false },
};

const DATASET_ORDER: ReportDataset[] = [
  "leads",
  "clicks",
  "placements",
  "subscribers",
  "lookups",
];

/**
 * Reports page: the one-screen performance summary plus one-click CSV
 * downloads. This is the page a prospective buyer reads.
 */
export default async function AdminReportsPage() {
  const admin = await getAdmin();
  if (!admin) notFound();

  const now = new Date();

  const [leadRows, clickRows, placementRows, subscriberRows] = await Promise.all([
    db.select().from(leads).orderBy(desc(leads.createdAt)),
    db
      .select({
        createdAt: affiliateClicks.createdAt,
        placement: affiliateClicks.placement,
        programId: affiliateClicks.programId,
        programSlug: affiliatePrograms.slug,
      })
      .from(affiliateClicks)
      .leftJoin(affiliatePrograms, eq(affiliateClicks.programId, affiliatePrograms.id))
      .orderBy(desc(affiliateClicks.createdAt)),
    db.select().from(sponsors),
    db.select().from(newsletterSubscribers),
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

  const summary = [
    ["Window", "Last 30 days vs the prior 30 days"],
    ["Leads captured", `${leadStats.comparison.current} (prior ${leadStats.comparison.previous})`],
    ["Leads all time", String(leadStats.total)],
    ["Affiliate clicks", `${clickStats.comparison.current} (prior ${clickStats.comparison.previous})`],
    ["Affiliate clicks all time", String(clickStats.total)],
    ["Active placements", String(placementStats.active)],
    ["Booked flat-fee revenue", usdFromCents(placementStats.bookedRevenueCents)],
    ["Placements expiring in 30d", String(placementStats.expiringIn30)],
    ["Confirmed subscribers", String(subscriberStats.confirmed)],
    ["Pending subscribers", String(subscriberStats.pending)],
  ];

  return (
    <main className="mx-auto w-full max-w-5xl px-6 pb-24 pt-32">
      <Link
        href="/admin"
        className="font-mono text-[11px] text-river transition-colors hover:text-ink"
      >
        ← ADMIN
      </Link>
      <h1 className="mt-6 font-display text-4xl font-medium leading-tight text-ink">
        Reports
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
        A one-screen summary of what the site has done, plus the raw exports
        behind it. Every figure is derived from database rows — nothing here is
        estimated.
      </p>

      <section className="mt-8 rounded-xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-medium text-ink">
          Performance summary
        </h2>
        <dl className="mt-4 divide-y divide-line border-y border-line">
          {summary.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-sm text-secondary">{label}</dt>
              <dd className="font-mono text-sm text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-medium text-ink">Exports</h2>
        <p className="mt-1 text-sm text-secondary">
          UTF-8 CSV with RFC 4180 quoting — opens cleanly in Excel and Sheets.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {DATASET_ORDER.map((dataset) => (
            <a
              key={dataset}
              href={`/api/admin/export/${dataset}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-river/40"
            >
              <span>
                <span className="block text-sm font-medium text-ink">
                  {REPORT_DATASETS[dataset].label}
                </span>
                <span className="mt-0.5 block font-mono text-[10px] text-muted">
                  {REPORT_DATASETS[dataset].columns.length} COLUMNS
                </span>
              </span>
              <span aria-hidden="true" className="text-muted">
                ↓
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-dashed border-line bg-surface p-6">
        <h2 className="font-display text-lg font-medium text-ink">
          What is deliberately not in these numbers
        </h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-secondary">
          <li>
            · No per-lead revenue. A lead row has no price or value column, by
            design — NC G.S. 93A prohibits compensation for referring a client
            to a licensed broker while unlicensed.
          </li>
          <li>
            · No estimated or projected figures. If a dataset is empty, it
            reports zero rather than a projection.
          </li>
          <li>
            · No page-view inflation. Lookup volume counts completed lookups,
            not impressions.
          </li>
        </ul>
      </section>
    </main>
  );
}
