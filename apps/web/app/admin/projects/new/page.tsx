import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin/auth";
import { AdminShell } from "../../admin-shell";
import { editorOptions } from "../load";
import { ProjectEditor } from "../project-editor";

export const metadata: Metadata = { title: "New project", robots: { index: false, follow: false } };

export default async function NewProjectPage() {
  const user = await requireUser();
  const opts = await editorOptions();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <AdminShell user={user}>
      <p className="text-sm">
        <Link href="/admin" className="text-navy hover:underline">
          All projects
        </Link>
      </p>
      <h1 className="mt-2 text-3xl">New project</h1>
      <p className="mt-2 max-w-2xl text-slate">
        Fill in what you have. It saves as a draft; the list on the right of the next page shows what is still needed to publish.
      </p>
      <div className="mt-6 max-w-4xl">
        <ProjectEditor
          isNew
          developers={opts.developers}
          areas={opts.areas}
          initial={{ type: "residential", published: false, sample: false, partner: false, prices: { asOf: today, source: "", priceType: "exact", rows: [], parking: 0, otherCharges: 0, maintenanceDeposit: 0 }, rera: { numbers: [] } }}
        />
      </div>
    </AdminShell>
  );
}
