import { publishCheck } from "@nh/db/import";
import { adminOnly, catalog, crmCaller, readJson, refreshSite } from "@/lib/crm-api/core";

/**
 * Admin only. Body { live: boolean }. Publishing is refused (409, with the check) while anything
 * required is missing; taking a project off the site always works.
 */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const denied = adminOnly(c);
  if (denied) return denied;
  const { slug } = await params;
  const live = ((await readJson(request)) as { live?: unknown } | undefined)?.live === true;
  const store = await catalog();
  const project = (await store.listProjects()).find((p) => p.slug === slug);
  if (!project || project.sample) return Response.json({ error: "Not found" }, { status: 404 });
  const check = publishCheck(project);
  if (live && !check.canPublish) return Response.json({ error: "Something required is missing.", check }, { status: 409 });
  await store.setPublished(slug, live);
  refreshSite();
  return Response.json({ published: live, check });
}
