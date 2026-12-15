import { catalog, crmCaller, readJson } from "@/lib/crm-api/core";

/** Body { ready: boolean }: mark a draft ready for an Admin to review, or move it back to draft. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const { slug } = await params;
  const body = (await readJson(request)) as { ready?: unknown } | undefined;
  const status = body?.ready === true ? "ready" : "draft";
  const store = await catalog();
  if (!(await store.adminSummaries()).some((s) => s.slug === slug)) return Response.json({ error: "Not found" }, { status: 404 });
  await store.setReviewStatus(slug, status);
  return Response.json({ reviewStatus: status });
}
