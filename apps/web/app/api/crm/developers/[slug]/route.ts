import { developerInput } from "@nh/db/catalog";
import { catalog, crmCaller, fieldErrors, readJson, refreshSite } from "@/lib/crm-api/core";

/** Create or update a developer (import format). Errors come back by field path. */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const { slug } = await params;
  const parsed = developerInput.safeParse(await readJson(request));
  if (!parsed.success) return Response.json({ errors: fieldErrors(parsed.error.issues) }, { status: 422 });
  if (parsed.data.slug !== slug) return Response.json({ errors: { slug: "The web address can't be changed." } }, { status: 422 });
  if (parsed.data.sample) return Response.json({ errors: { sample: "Sample developers can't be saved here." } }, { status: 422 });
  await (await catalog()).upsertDeveloper(parsed.data);
  refreshSite();
  return Response.json({ saved: true });
}
