import { notFound } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { sponsors } from "@/db/schema";
import { getAdmin } from "@/lib/admin-auth";
import { activeSponsors, expiringSoon } from "@/lib/sponsors";
import { usdFromCents } from "@/lib/utils";
import Link from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Placements — AshevilleRE admin",
  robots: { index: false, follow: false },
};

export default async function AdminPlacementsPage() {
  const admin = await getAdmin();
  if (!admin) notFound();

  const rows = await db.select().from(sponsors).orderBy(desc(sponsors.activeFrom));
  const now = new Date();
  const active = activeSponsors(rows, now);
  const expiring = expiringSoon(rows, 30, now);
  const booked = active.reduce((sum, r) => sum + Math.max(0, r.priceCents ?? 0), 0);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
      <Link
        href="/admin"
        className="font-mono text-[11px] text-river transition-colors hover:text-ink"
      >
        ← ADMIN
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-medium leading-tight text-ink">
            Placements
          </h1>
          <p className="mt-2 text-sm text-secondary">
            {active.length} active · {usdFromCents(booked)} booked ·{" "}
            {expiring.length} expiring within 30 days
          </p>
        </div>
        <a
          href="/api/admin/export/placements"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors hover:bg-brand-hover"
        >
          Export CSV
        </a>
      </div>

      {rows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-secondary">
          No placements yet. Run <code className="font-mono text-xs">pnpm db:seed</code>{" "}
          to load the example inventory, then edit the windows and fees in
          Drizzle Studio.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                {["Business", "Tier", "Window", "Flat fee", "Status"].map((h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-muted uppercase"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const today = now.toISOString().slice(0, 10);
                const isActive = r.activeFrom <= today && today <= r.activeTo;
                return (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="px-3 py-2.5">
                      <span className="block text-ink">{r.name}</span>
                      {r.tagline && (
                        <span className="mt-0.5 block text-[11px] text-muted">
                          {r.tagline}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-secondary">
                      {r.tier}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-secondary">
                      {r.activeFrom} → {r.activeTo}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-contour">
                      {usdFromCents(r.priceCents)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`font-mono text-[10px] uppercase ${
                          isActive ? "text-safe" : "text-muted"
                        }`}
                      >
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-6 max-w-2xl text-[11px] leading-relaxed text-muted">
        Placement fees are flat and fixed for the agreed window. They are never
        tied to a lead, a referral, or a transaction — NC G.S. 93A-2(a) /
        93A-6(a)(9) prohibits paying an unlicensed party for client referrals.
      </p>
    </main>
  );
}
