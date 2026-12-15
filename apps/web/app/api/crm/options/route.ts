import { getAreas } from "@/lib/content/areas";
import { catalog, crmCaller } from "@/lib/crm-api/core";

/** Choices for the CRM's project form: areas (as on the website) and developers. */
export async function GET(request: Request) {
  const c = crmCaller(request);
  if (c instanceof Response) return c;
  const developers = (await (await catalog()).listDevelopers()).filter((d) => !d.sample).map((d) => ({ value: d.slug, label: d.name }));
  const areas = getAreas()
    .map((a) => ({ value: a.slug, label: a.name }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return Response.json({
    areas,
    developers,
    statuses: [
      { value: "pre-launch", label: "Pre-launch" },
      { value: "new-launch", label: "New launch" },
      { value: "under-construction", label: "Under construction" },
      { value: "ready", label: "Ready to move" },
    ],
  });
}
