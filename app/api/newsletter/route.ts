import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { buildSubscriberRow, newsletterLinks, validateNewsletter } from "@/lib/newsletter";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT = 5;

/**
 * Newsletter signup. Double opt-in: the row is created unconfirmed and only
 * counts once the confirmation link is clicked.
 *
 * Always returns 200 for a well-formed address, whether or not it was already
 * on the list. That prevents the endpoint from being used to enumerate
 * subscribers, and there is nothing useful to tell the visitor either way.
 */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`newsletter:${clientIp(req)}`, LIMIT);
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

  const v = validateNewsletter(body);
  if (!v.ok) {
    return NextResponse.json({ error: v.error }, { status: 400 });
  }

  const source =
    typeof (body as Record<string, unknown>).source === "string"
      ? String((body as Record<string, unknown>).source).slice(0, 40)
      : undefined;

  // Fail with a clear, actionable message rather than a bare 503. The secret
  // is required to mint confirm/unsubscribe links; without it any token we
  // issued would be guessable, so subscribing must not silently succeed.
  if (!process.env.NEWSLETTER_CONFIRM_SECRET?.trim()) {
    console.error(
      "[newsletter] NEWSLETTER_CONFIRM_SECRET is not set — signup is disabled"
    );
    return NextResponse.json(
      { error: "Newsletter signup isn’t configured yet." },
      { status: 503 }
    );
  }

  let links: { confirm: string; unsubscribe: string } | null = null;
  try {
    const existing = await db
      .select({ id: newsletterSubscribers.id })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, v.payload.email))
      .limit(1);

    if (existing.length === 0) {
      const row = buildSubscriberRow(v.payload.email, { source: source as never });
      await db.insert(newsletterSubscribers).values(row);
      links = newsletterLinks(row.id);
    }
  } catch (err) {
    console.error("[newsletter] subscribe failed:", err);
    return NextResponse.json(
      { error: "Couldn’t subscribe right now — please try again." },
      { status: 503 }
    );
  }

  // Send the confirmation email when configured. A delivery failure does not
  // fail the request: the row exists and can be re-confirmed.
  if (links) {
    const apiKey = process.env.AUTH_RESEND_KEY?.trim();
    if (apiKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from:
              process.env.EMAIL_FROM?.trim() ||
              "AshevilleRE <onboarding@resend.dev>",
            to: v.payload.email,
            subject: "Confirm your AshevilleRE subscription",
            text: [
              "One click to confirm you want AshevilleRE market notes.",
              "",
              links.confirm,
              "",
              "If you didn't ask for this, ignore the email and nothing happens.",
              `Unsubscribe any time: ${links.unsubscribe}`,
            ].join("\n"),
          }),
          signal: AbortSignal.timeout(8000),
        });
      } catch (err) {
        console.error("[newsletter] confirmation email failed:", err);
      }
    }
  }

  return NextResponse.json({ ok: true });
}
