import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Link from "@/i18n/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { verifyToken } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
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
  if (id && token && verifyToken(id, token, "unsubscribe")) {
    try {
      await db
        .delete(newsletterSubscribers)
        .where(eq(newsletterSubscribers.id, id));
      ok = true;
    } catch (err) {
      console.error("[newsletter] unsubscribe failed:", err);
    }
  }

  return (
    <main className="mx-auto w-full max-w-xl px-6 pb-24 pt-32">
      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        Newsletter
      </p>
      <h1 className="mt-3 font-display text-3xl font-medium leading-tight text-ink sm:text-4xl">
        {ok ? "You're unsubscribed." : "That link didn't work."}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-secondary">
        {ok
          ? "Your address has been removed from the list. No hard feelings."
          : "The unsubscribe link may have expired. Reply to any newsletter email and it will be handled."}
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
