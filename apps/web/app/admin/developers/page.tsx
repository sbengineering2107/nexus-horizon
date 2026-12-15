import type { Metadata } from "next";
import { requireUser } from "@/lib/admin/auth";
import { adminCatalog } from "@/lib/admin/catalog";
import { AdminShell } from "../admin-shell";
import { DeveloperForm } from "./developer-form";

export const metadata: Metadata = { title: "Developers", robots: { index: false, follow: false } };

export default async function DevelopersPage() {
  const user = await requireUser();
  const developers = (await (await adminCatalog()).listDevelopers()).filter((d) => !d.sample);
  return (
    <AdminShell user={user}>
      <h1 className="text-3xl">Developers</h1>
      <p className="mt-2 max-w-2xl text-slate">Add a developer before adding its projects. The past-project record comes from MahaRERA.</p>
      <h2 className="mt-8 text-xl">Add a developer</h2>
      <div className="mt-3">
        <DeveloperForm />
      </div>
      <h2 className="mt-10 text-xl">Developers ({developers.length})</h2>
      <div className="mt-3 space-y-3">
        {developers.map((d) => (
          <details key={d.slug} className="rounded-xl border border-line bg-white">
            <summary className="cursor-pointer p-4 font-semibold text-basalt">{d.name}</summary>
            <div className="p-4 pt-0">
              <DeveloperForm initial={d} />
            </div>
          </details>
        ))}
      </div>
    </AdminShell>
  );
}
