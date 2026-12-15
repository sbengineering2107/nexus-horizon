import { projectInput } from "@nh/db/catalog";
import { publishCheck } from "@nh/db/import";
import { catalog, crmCaller, fieldErrors, readJson, refreshSite } from "@/lib/crm-api/core";

type Ctx = { params: Promise<{ slug: string }> };

/** One project in the import format (the same shape PUT takes), with its publish check. */
export async function GET(request: Request, { params }: Ctx) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const { slug } = await params;
  const store = await catalog();
  const [project, summary] = await Promise.all([
    store.listProjects().then((all) => all.find((p) => p.slug === slug)),
    store.adminSummaries().then((all) => all.find((s) => s.slug === slug)),
  ]);
  if (!project || project.sample) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ project, reviewStatus: summary?.reviewStatus ?? "draft", check: publishCheck(project) });
}

/**
 * Create or update a project. The whole project is validated; on any error nothing is written and
 * the reply lists the errors by field path (e.g. "prices.rows.0.carpetSqft"). Publishing is a
 * separate step: a live project stays live only if it still passes the publish check.
 */
export async function PUT(request: Request, { params }: Ctx) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const { slug } = await params;
  const parsed = projectInput.safeParse(await readJson(request));
  if (!parsed.success) return Response.json({ errors: fieldErrors(parsed.error.issues) }, { status: 422 });
  if (parsed.data.slug !== slug) return Response.json({ errors: { slug: "The web address can't be changed." } }, { status: 422 });
  if (parsed.data.sample) return Response.json({ errors: { sample: "Sample projects can't be saved here." } }, { status: 422 });

  const store = await catalog();
  const [existing, developers] = await Promise.all([store.listProjects().then((all) => all.find((p) => p.slug === slug)), store.listDevelopers()]);
  if (!developers.some((d) => d.slug === parsed.data.developer && !d.sample)) {
    return Response.json({ errors: { developer: "Choose a developer that exists (add it first)." } }, { status: 422 });
  }
  const check = publishCheck(parsed.data);
  const wasLive = existing?.published ?? false;
  const published = wasLive && check.canPublish;
  await store.upsertProject({ ...parsed.data, published });
  if (wasLive) refreshSite();
  return Response.json({
    saved: true,
    published,
    takenOffline: wasLive && !published,
    check,
  });
}
