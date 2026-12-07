import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { getAdmin, requireAdmin } from "@/lib/admin-auth";
import { LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS } from "@/lib/analytics";
import Link from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Leads — AshevilleRE admin",
  robots: { index: false, follow: false },
};

/**
 * Lead management.
 *
 * The status transition is a server action with its OWN authorization check.
 * Gating only the page would leave the mutation reachable as a POST without
 * ever rendering this route.
 */
async function updateLeadStatus(formData: FormData) {
  "use server";
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id) return;
  if (!["new", "routed", "contacted", "closed"].includes(status)) return;

  await db.update(leads).set({ status: status as never }).where(eq(leads.id, id));
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export default async function AdminLeadsPage() {
  const admin = await getAdmin();
  if (!admin) notFound();

  const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));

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
            Leads
          </h1>
          <p className="mt-2 text-sm text-secondary">
            {rows.length} total · every submission is stored before the
            notification email is attempted.
          </p>
        </div>
        <a
          href="/api/admin/export/leads"
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-card transition-colors hover:bg-brand-hover"
        >
          Export CSV
        </a>
      </div>

      {rows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-secondary">
          No leads yet.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                {["When (UTC)", "Email", "Name", "Source", "Address", "Panels", "Status"].map(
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
              {rows.map((l) => (
                <tr key={l.id} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-muted">
                    {l.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  </td>
                  <td className="px-3 py-2.5 text-ink">{l.email}</td>
                  <td className="px-3 py-2.5 text-secondary">{l.name ?? "—"}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-secondary">
                    {LEAD_SOURCE_LABELS[l.source as keyof typeof LEAD_SOURCE_LABELS] ??
                      l.source}
                  </td>
                  <td className="max-w-[220px] truncate px-3 py-2.5 text-secondary">
                    {l.address ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-muted">
                    {l.contextPanels
                      ? (JSON.parse(l.contextPanels) as string[]).join(", ")
                      : "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <form action={updateLeadStatus} className="flex items-center gap-1.5">
                      <input type="hidden" name="id" value={l.id} />
                      <label htmlFor={`status-${l.id}`} className="sr-only">
                        Status for {l.email}
                      </label>
                      <select
                        id={`status-${l.id}`}
                        name="status"
                        defaultValue={l.status}
                        className="rounded-md border border-line bg-paper px-2 py-1 font-mono text-[11px] text-ink"
                      >
                        {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="rounded-md border border-line px-2 py-1 font-mono text-[10px] text-secondary transition-colors hover:text-ink"
                      >
                        Save
                      </button>
                    </form>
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
