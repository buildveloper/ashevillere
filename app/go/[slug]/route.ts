import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { affiliateClicks, affiliatePrograms } from "@/db/schema";
import {
  DEFAULT_PROGRAMS,
  isSafeDestination,
  resolveDestination,
  subidFor,
  type AffiliateCategory,
  type AffiliateProgram,
} from "@/lib/affiliates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Affiliate click-through.
 *
 * Records the click, then 302s to the vendor. Server-side so the link works
 * without JavaScript, the destination stays editable in the database, and the
 * click is attributable even if the visitor blocks analytics.
 *
 * The destination is validated against http/https before use: a misconfigured
 * program must not be able to emit a javascript: or data: Location header.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const placement = req.nextUrl.searchParams.get("p") ?? "unknown";

  // Start from the shipped defaults. A program only resolves when it is both
  // enabled and backed by a real affiliate agreement — routing to a vendor
  // without one would attach attribution that does not exist.
  let program: AffiliateProgram | undefined = DEFAULT_PROGRAMS.find(
    (p) => p.slug === slug && p.active && p.partnered
  );
  let programId = slug;

  try {
    const rows = await db
      .select()
      .from(affiliatePrograms)
      .where(eq(affiliatePrograms.slug, slug))
      .limit(1);
    const row = rows[0];
    if (row) {
      programId = row.id;
      program = row.active && row.partnered
        ? {
            slug: row.slug,
            name: row.name,
            category: row.category as AffiliateCategory,
            urlTemplate: row.urlTemplate,
            disclosure: row.disclosure ?? undefined,
            priority: row.priority,
            active: row.active,
            partnered: row.partnered,
          }
        : undefined;
    }
  } catch {
    // Database unavailable — the shipped default still applies.
  }

  if (!program) {
    return NextResponse.redirect(new URL("/", req.url), 302);
  }

  const destination = resolveDestination(
    program,
    subidFor(placement, "affiliate")
  );

  if (!isSafeDestination(destination)) {
    console.error("[affiliate] refusing unsafe destination for", slug);
    return NextResponse.redirect(new URL("/", req.url), 302);
  }

  // Best-effort attribution: a logging failure must not cost the visitor
  // their click-through.
  try {
    const referer = req.headers.get("referer")?.slice(0, 300) ?? null;
    await db.insert(affiliateClicks).values({
      programId,
      createdAt: new Date(),
      path: referer,
      placement,
      sessionHash: null,
      referrer: referer,
    });
  } catch (err) {
    console.error("[affiliate] click not recorded:", err);
  }

  const res = NextResponse.redirect(destination, 302);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
