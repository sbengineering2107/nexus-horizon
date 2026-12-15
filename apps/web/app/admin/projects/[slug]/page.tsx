import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publishCheck } from "@nh/db/import";
import { requireUser } from "@/lib/admin/auth";
import { adminCatalog } from "@/lib/admin/catalog";
import { AdminShell } from "../../admin-shell";
import { editorOptions } from "../load";
import { ProjectEditor } from "../project-editor";
import { WorkflowPanel } from "../workflow-panel";

export const metadata: Metadata = { title: "Edit project", robots: { index: false, follow: false } };

export default async function EditProjectPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ blocked?: string; saved?: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const { blocked, saved } = await searchParams;
  const store = await adminCatalog();
  const [record, summaries, opts] = await Promise.all([
    store.listProjects().then((all) => all.find((p) => p.slug === slug)),
    store.adminSummaries(),
    editorOptions(),
  ]);
  if (!record) notFound();
  const summary = summaries.find((s) => s.slug === slug)!;
  return (
    <AdminShell user={user}>
      <p className="text-sm">
        <Link href="/admin" className="text-navy hover:underline">
          All projects
        </Link>
      </p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl">{record.name}</h1>
        {record.published && (
          <Link href={`/projects/${slug}`} className="text-sm font-semibold text-navy hover:underline" target="_blank">
            View live page
          </Link>
        )}
      </div>
      {blocked && <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">Not published: something required is still missing (see the list).</p>}
      {saved && <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Draft created.</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <ProjectEditor initial={record} isNew={false} developers={opts.developers} areas={opts.areas} />
        </div>
        {/* On phones the status and Publish button come first; on large screens they sit beside the form. */}
        <aside className="order-first lg:sticky lg:top-24 lg:order-none lg:self-start">
          <WorkflowPanel
            slug={slug}
            check={publishCheck(record)}
            published={record.published}
            reviewStatus={summary.reviewStatus}
            isOwner={user.role === "owner"}
            isPreLaunch={record.status === "pre-launch"}
          />
        </aside>
      </div>
    </AdminShell>
  );
}
