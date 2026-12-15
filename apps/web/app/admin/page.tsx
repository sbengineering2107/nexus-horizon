import type { Metadata } from "next";
import Link from "next/link";
import { publishCheck } from "@nh/db/import";
import { requireUser } from "@/lib/admin/auth";
import { adminCatalog } from "@/lib/admin/catalog";
import { STATUS_LABEL } from "@/lib/projects/format";
import { AdminShell } from "./admin-shell";
import { loadPreparedProjects } from "./projects/actions";

export const metadata: Metadata = { title: "Projects", robots: { index: false, follow: false } };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ denied?: string; loaded?: string }> }) {
  const user = await requireUser();
  const { denied, loaded } = await searchParams;
  const store = await adminCatalog();
  const [records, summaries] = await Promise.all([store.listProjects(), store.adminSummaries()]);
  const rows = summaries
    .map((s) => ({ s, p: records.find((r) => r.slug === s.slug)! }))
    .filter(({ p }) => p && !p.sample)
    .map(({ s, p }) => ({ s, p, check: publishCheck(p) }));

  return (
    <AdminShell user={user}>
      {loaded && <p className="mb-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Prepared projects loaded as drafts.</p>}
      {denied && <p className="mb-4 rounded-md bg-gold/15 px-3 py-2 text-sm text-gold-deep">That page is for the owner.</p>}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl">Projects</h1>
        <div className="flex flex-wrap gap-2">
          {user.role === "owner" && (
            <form action={loadPreparedProjects}>
              <button type="submit" className="rounded-md border border-navy px-4 py-2 text-sm font-semibold text-navy">
                Load prepared projects
              </button>
            </form>
          )}
          <Link href="/admin/projects/new" className="rounded-md bg-navy px-4 py-2 text-sm font-semibold text-white">
            Add project
          </Link>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-mist-strong bg-white p-6 text-slate">No projects yet. Add the first one.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
          {rows.map(({ s, p, check }) => (
            <li key={s.slug}>
              <Link href={`/admin/projects/${s.slug}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-paper">
                <span>
                  <span className="block font-semibold text-basalt">{p.name}</span>
                  <span className="text-sm text-slate">
                    {STATUS_LABEL[p.status]} · updated {s.updatedAt.toISOString().slice(0, 10)}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  {s.published ? (
                    <span className="rounded bg-emerald-50 px-2 py-1 text-emerald-800">Live</span>
                  ) : s.reviewStatus === "ready" ? (
                    <span className="rounded bg-gold/15 px-2 py-1 text-gold-deep">Ready for review</span>
                  ) : (
                    <span className="rounded bg-mist px-2 py-1 text-slate">Draft</span>
                  )}
                  {check.blocking.length > 0 ? (
                    <span className="rounded bg-red-50 px-2 py-1 text-red-800">
                      {check.blocking.length} needed to publish
                    </span>
                  ) : (
                    <span className="rounded bg-emerald-50 px-2 py-1 text-emerald-800">Ready to publish</span>
                  )}
                  {check.recommended.length > 0 && <span className="rounded bg-paper px-2 py-1 text-slate">{check.recommended.length} recommended</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
