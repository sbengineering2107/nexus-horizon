import file from "@nh/db/data";
import { parseCatalogFile } from "@nh/db/catalog";
import { publishCheck } from "@nh/db/import";
import { adminOnly, catalog, crmCaller, refreshSite } from "@/lib/crm-api/core";

/**
 * Admin only. Loads the projects prepared in the repository (packages/db/data/catalog.json) as
 * drafts. Re-running updates them; one that is already live stays live only if it still passes the check.
 */
export async function POST(request: Request) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const denied = adminOnly(c);
  if (denied) return denied;
  const parsed = parseCatalogFile(file);
  const store = await catalog();
  const live = new Set((await store.listProjects()).filter((p) => p.published).map((p) => p.slug));
  for (const d of parsed.developers) await store.upsertDeveloper(d);
  for (const p of parsed.projects) await store.upsertProject({ ...p, published: live.has(p.slug) && publishCheck(p).canPublish });
  refreshSite();
  return Response.json({ developers: parsed.developers.length, projects: parsed.projects.map((p) => p.slug) });
}
