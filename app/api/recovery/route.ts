import { NextRequest, NextResponse } from "next/server";
import { lookupRecoveryContext } from "@/lib/recovery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat"));
  const lon = Number(req.nextUrl.searchParams.get("lon"));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "Missing lat/lon." }, { status: 400 });
  }
  // The parcel lookup is address-driven: without the matched address the
  // county address→parcel link table cannot be queried, and the panel would
  // always report the parcel-gap message. Pass it through.
  const address = req.nextUrl.searchParams.get("address")?.trim() || undefined;
  const result = await lookupRecoveryContext(lat, lon, address);
  return NextResponse.json(result);
}
