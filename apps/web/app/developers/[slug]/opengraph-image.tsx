import { getDeveloper, getDevelopers } from "@/lib/projects/data";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/seo/og-image";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Developer's Pune projects and delivery record";

export async function generateStaticParams() {
  return (await getDevelopers()).map((d) => ({ slug: d.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getDeveloper((await params).slug);
  return ogImage({ kicker: "Developer", title: d ? `${d.name}: Pune projects and delivery record` : "Pune developers" });
}
