import { getProject, getVisibleProjects } from "@/lib/projects/data";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/seo/og-image";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "New project in Pune";

export async function generateStaticParams() {
  return (await getVisibleProjects()).map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProject((await params).slug);
  return ogImage({ kicker: p ? `New project in ${p.areaName}` : "New projects", title: p ? `${p.name} by ${p.developerName}` : "New projects in Pune" });
}
