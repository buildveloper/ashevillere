import { notFound } from "next/navigation";
import { db } from "@/db";
import { providers } from "@/db/schema";
import { getAdmin } from "@/lib/admin-auth";
import Link from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Providers — AshevilleRE admin",
  robots: { index: false, follow: false },
};

type ProviderRow = typeof providers.$inferSelect;

export default async function AdminProvidersPage() {
  const admin = await getAdmin();
  if (!admin) notFound();

  let rows: ProviderRow[] = [];
  let failed = false;
  try {
    rows = await db.select().from(providers);
  } catch (err) {
    console.error("[admin] providers query failed:", err);
    failed = true;
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
      <Link
        href="/admin"
        className="font-mono text-[11px] text-river transition-colors hover:text-ink"
      >
        ← ADMIN
      </Link>
      <h1 className="mt-6 font-display text-4xl font-medium leading-tight text-ink">
        Directory providers
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
        Only <span className="font-mono text-xs">status = active</span> rows
        render publicly. The seed data ships as{" "}
        <span className="font-mono text-xs">pending</span> so nothing unverified
        appears on the live site before you review it.
      </p>

      {failed ? (
        <p className="mt-10 rounded-xl border border-clay/30 bg-surface p-6 text-sm text-secondary">
          The providers table is unavailable. Run{" "}
          <code className="font-mono text-xs">pnpm db:migrate</code> to apply the
          schema.
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-secondary">
          No providers yet. Run <code className="font-mono text-xs">pnpm db:seed</code>{" "}
          to load the example listings.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                {["Name", "Category", "Tier", "License", "Status"].map((h) => (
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
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0">
                  <td className="px-3 py-2.5 text-ink">{r.name}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-secondary">
                    {r.category}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-secondary">
                    {r.tier}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-muted">
                    {r.licenseNumber ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] uppercase">
                    <span className={r.status === "active" ? "text-safe" : "text-muted"}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
