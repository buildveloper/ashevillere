import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { verifyToken } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirm your subscription",
  robots: { index: false, follow: false },
};

/**
 * Newsletter confirmation. Verifies the HMAC before touching the row, so a
 * guessed id cannot confirm someone else's subscription.
 */
export default async function ConfirmPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ id?: string; token?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { id, token } = await searchParams;

  let ok = false;
  if (id && token && verifyToken(id, token, "confirm")) {
    try {
      await db
        .update(newsletterSubscribers)
        .set({ confirmedAt: new Date() })
        .where(eq(newsletterSubscribers.id, id));
      ok = true;
    } catch (err) {
      console.error("[newsletter] confirm failed:", err);
    }
  }

  return (
    <main className="mx-auto w-full max-w-xl px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        Newsletter
      </p>
      <h1 className="mt-3 font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
        {ok ? "You're subscribed." : "That link didn't work."}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-secondary">
        {ok
          ? "Thanks for reading. You'll get market notes when there's something worth saying — flood map revisions, rental rule changes, and what the public records actually show."
          : "The confirmation link may have expired, or it was already used. You can sign up again from the footer of any page."}
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-river transition-colors hover:text-ink"
      >
        Back to the lookup →
      </Link>
    </main>
  );
}
