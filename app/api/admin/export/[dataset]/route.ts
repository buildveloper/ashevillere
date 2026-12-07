import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, gte, lt } from "drizzle-orm";
import { db } from "@/db";
import {
  affiliateClicks,
  affiliatePrograms,
  leads,
  lookupEvents,
  newsletterSubscribers,
  sponsors,
} from "@/db/schema";
import { getAdmin } from "@/lib/admin-auth";
import {
  CLICK_COLUMNS,
  LEAD_COLUMNS,
  LOOKUP_COLUMNS,
  PLACEMENT_COLUMNS,
  SUBSCRIBER_COLUMNS,
  reportFilename,
  toCsvWithBom,
  type LookupExportRow,
  type ReportDataset,
} from "@/lib/reports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Admin CSV export.
 *
 * Gated by the same allowlist as the admin pages, and re-checked here rather
 * than trusting the caller: this endpoint returns every lead's contact details,
 * so it must fail closed on its own.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ dataset: string }> }
) {
  const admin = await getAdmin();
  if (!admin) {
    // 404 rather than 403: a signed-in non-admin should not learn that the
    // route exists and is merely forbidden.
    return new NextResponse("Not found", { status: 404 });
  }

  const { dataset } = await params;
  const csv = await buildCsv(dataset as ReportDataset);
  if (csv === null) {
    return new NextResponse("Unknown dataset", { status: 404 });
  }

  return new NextResponse(csv.body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${csv.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

async function buildCsv(
  dataset: ReportDataset
): Promise<{ body: string; filename: string } | null> {
  const now = new Date();

  switch (dataset) {
    case "leads": {
      const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));
      return {
        body: toCsvWithBom(
          rows.map((r) => ({
            id: r.id,
            createdAt: r.createdAt,
            name: r.name,
            email: r.email,
            phone: r.phone,
            message: r.message,
            source: r.source,
            sourcePath: r.sourcePath,
            address: r.address,
            zip: r.zip,
            status: r.status,
            providerId: r.providerId,
          })),
          LEAD_COLUMNS
        ),
        filename: reportFilename("ashevillere-leads", now),
      };
    }

    case "clicks": {
      const rows = await db
        .select({
          id: affiliateClicks.id,
          createdAt: affiliateClicks.createdAt,
          programId: affiliateClicks.programId,
          placement: affiliateClicks.placement,
          path: affiliateClicks.path,
          programSlug: affiliatePrograms.slug,
          programName: affiliatePrograms.name,
        })
        .from(affiliateClicks)
        .leftJoin(
          affiliatePrograms,
          eq(affiliateClicks.programId, affiliatePrograms.id)
        )
        .orderBy(desc(affiliateClicks.createdAt));

      return {
        body: toCsvWithBom(
          rows.map((r) => ({
            id: r.id,
            createdAt: r.createdAt,
            programSlug: r.programSlug ?? r.programId,
            programName: r.programName ?? "Unknown program",
            placement: r.placement,
            path: r.path,
          })),
          CLICK_COLUMNS
        ),
        filename: reportFilename("ashevillere-clicks", now),
      };
    }

    case "placements": {
      const rows = await db.select().from(sponsors).orderBy(sponsors.activeFrom);
      return {
        body: toCsvWithBom(
          rows.map((r) => ({
            id: r.id,
            name: r.name,
            tier: r.tier,
            contactName: r.contactName,
            contactEmail: r.contactEmail,
            activeFrom: r.activeFrom,
            activeTo: r.activeTo,
            priceCents: r.priceCents,
            providerId: r.providerId,
          })),
          PLACEMENT_COLUMNS
        ),
        filename: reportFilename("ashevillere-placements", now),
      };
    }

    case "subscribers": {
      const rows = await db
        .select()
        .from(newsletterSubscribers)
        .orderBy(desc(newsletterSubscribers.createdAt));
      return {
        body: toCsvWithBom(
          rows.map((r) => ({
            id: r.id,
            email: r.email,
            createdAt: r.createdAt,
            confirmedAt: r.confirmedAt,
            source: r.source,
            zip: r.zip,
          })),
          SUBSCRIBER_COLUMNS
        ),
        filename: reportFilename("ashevillere-subscribers", now),
      };
    }

    case "lookups": {
      // Aggregate only. lookup_events stores no address by design, so this
      // export can never leak one.
      const cutoff = new Date(now.getTime() - 90 * 86_400_000);
      const rows = await db
        .select()
        .from(lookupEvents)
        .where(
          and(gte(lookupEvents.createdAt, cutoff), lt(lookupEvents.createdAt, now))
        );

      const byZip = new Map<string, Omit<LookupExportRow, "zip">>();
      for (const row of rows) {
        const key = row.zip ?? "(none)";
        const entry =
          byZip.get(key) ?? { lookups: 0, flood: 0, str: 0, recovery: 0 };
        entry.lookups += 1;
        if (row.flood) entry.flood += 1;
        if (row.str) entry.str += 1;
        if (row.recovery) entry.recovery += 1;
        byZip.set(key, entry);
      }

      const aggregated: LookupExportRow[] = [...byZip.entries()]
        .map(([zip, counts]) => ({ zip, ...counts }))
        .sort((a, b) => b.lookups - a.lookups);

      return {
        body: toCsvWithBom(aggregated, LOOKUP_COLUMNS),
        filename: reportFilename("ashevillere-lookups", now),
      };
    }

    default:
      return null;
  }
}
