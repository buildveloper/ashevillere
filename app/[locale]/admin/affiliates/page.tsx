import { notFound } from "next/navigation";
import { db } from "@/db";
import { affiliatePrograms } from "@/db/schema";
import { getAdmin } from "@/lib/admin-auth";
import { AFFILIATE_CATEGORY_LABELS, DEFAULT_PROGRAMS } from "@/lib/affiliates";
import Link from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Affiliate programs — AshevilleRE admin",
  robots: { index: false, follow: false },
};

type ProgramRow = typeof affiliatePrograms.$inferSelect;

export default async function AdminAffiliatesPage() {
  const admin = await getAdmin();
  if (!admin) notFound();

  let rows: ProgramRow[] = [];
  try {
    rows = await db.select().from(affiliatePrograms);
  } catch (err) {
    console.error("[admin] affiliate query failed:", err);
  }

  // The shipped defaults are what actually render until the table is populated.
  const usingDefaults = rows.length === 0;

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
            Affiliate programs
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary">
            {usingDefaults
              ? "Rendering the shipped defaults. Insert rows here to override destinations and priority without a deploy."
              : `${rows.length} programs configured.`}
          </p>
        </div>
        <a
          href="/api/admin/export/clicks"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors hover:bg-brand-hover"
        >
          Export clicks
        </a>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Program", "Slug", "Category", "Priority", "Active", "Destination"].map(
                (h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-muted uppercase"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {usingDefaults
              ? DEFAULT_PROGRAMS.map((p) => (
                  <tr key={p.slug} className="border-b border-line last:border-0">
                    <td className="px-3 py-2.5 text-ink">{p.name}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-secondary">
                      {p.slug}
                    </td>
                    <td className="px-3 py-2.5 text-secondary">
                      {AFFILIATE_CATEGORY_LABELS[p.category]}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-secondary">
                      {p.priority}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[10px] uppercase">
                      <span className={p.active ? "text-safe" : "text-muted"}>
                        {p.active ? "yes" : "no"}
                      </span>
                    </td>
                    <td className="max-w-[280px] truncate px-3 py-2.5 font-mono text-[10px] text-muted">
                      {p.urlTemplate}
                    </td>
                  </tr>
                ))
              : rows.map((p) => (
                  <tr key={p.id} className="border-b border-line last:border-0">
                    <td className="px-3 py-2.5 text-ink">{p.name}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-secondary">
                      {p.slug}
                    </td>
                    <td className="px-3 py-2.5 text-secondary">
                      {AFFILIATE_CATEGORY_LABELS[
                        p.category as keyof typeof AFFILIATE_CATEGORY_LABELS
                      ] ?? p.category}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-secondary">
                      {p.priority}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[10px] uppercase">
                      <span className={p.active ? "text-safe" : "text-muted"}>
                        {p.active ? "yes" : "no"}
                      </span>
                    </td>
                    <td className="max-w-[280px] truncate px-3 py-2.5 font-mono text-[10px] text-muted">
                      {p.urlTemplate}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      <p className="mt-6 max-w-2xl text-[11px] leading-relaxed text-muted">
        Every affiliate link routes through <span className="font-mono">/go/[slug]</span>,
        which records the click and then redirects. Destinations are validated as
        http/https before redirecting, so a mistyped template cannot emit a
        javascript: or data: URL. Blocks always render a visible label and carry{" "}
        <span className="font-mono">rel=&quot;sponsored nofollow&quot;</span>.
      </p>
    </main>
  );
}
