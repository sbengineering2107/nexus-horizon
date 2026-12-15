import { catalog, crmCaller } from "@/lib/crm-api/core";

/** Every developer, in the import format. */
export async function GET(request: Request) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const developers = (await (await catalog()).listDevelopers()).filter((d) => !d.sample);
  return Response.json({ developers });
}
