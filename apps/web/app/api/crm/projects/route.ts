import { publishCheck } from "@nh/db/import";
import { catalog, crmCaller } from "@/lib/crm-api/core";

/** Every project (drafts included) with its workflow state and what blocks publishing. */
export async function GET(request: Request) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const store = await catalog();
  const [records, summaries] = await Promise.all([store.listProjects(), store.adminSummaries()]);
  const projects = summaries
    .map((s) => ({ s, p: records.find((r) => r.slug === s.slug) }))
    .filter(({ p }) => p && !p.sample)
    .map(({ s, p }) => ({
      slug: s.slug,
      name: s.name,
      developer: p!.developer,
      area: p!.area,
      status: s.status,
      published: s.published,
      reviewStatus: s.reviewStatus,
      updatedAt: s.updatedAt.toISOString(),
      check: publishCheck(p!),
    }));
  return Response.json({ projects });
}
