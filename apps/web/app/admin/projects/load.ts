import "server-only";
import { getAreas } from "@/lib/content/areas";
import { adminCatalog } from "@/lib/admin/catalog";

export async function editorOptions() {
  const store = await adminCatalog();
  const developers = (await store.listDevelopers()).filter((d) => !d.sample).map((d) => ({ value: d.slug, label: d.name }));
  const areas = getAreas()
    .map((a) => ({ value: a.slug, label: a.name }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return { developers, areas };
}
