import { NextRequest, NextResponse } from "next/server";
import { buildLeadRow, notifyLead, validateLead } from "@/lib/lead";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { db } from "@/db";
import { leads } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Abuse floor: 5 submissions/min/IP.
const LIMIT = 5;

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = rateLimit(`lead:${ip}`, LIMIT);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions — try again in a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const v = validateLead(body);
  if (!v.ok) {
    return NextResponse.json({ error: v.error }, { status: 400 });
  }

  // 1. Persist. This is the authoritative record and the thing that makes
  //    revenue proof possible, so it happens before any network side effect.
  const row = buildLeadRow(v.payload, { ip });
  try {
    await db.insert(leads).values(row);
  } catch (err) {
    console.error("[lead] insert failed:", err);
    return NextResponse.json(
      { error: "Couldn’t save that right now — please try again in a moment." },
      { status: 503 }
    );
  }

  // 2. Notify, best-effort. A failed email is logged and swallowed: the lead
  //    is already stored, and reporting failure would prompt a duplicate
  //    submission that creates a second row.
  const notified = await notifyLead(v.payload);
  if (!notified.ok) {
    console.error("[lead] notification failed (lead was saved):", notified.detail);
  }

  return NextResponse.json({ ok: true });
}
