import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/seo/og-image";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "New projects in Pune, checked on MahaRERA";

export default function Image() {
  return ogImage({ kicker: "New projects", title: "New projects in Pune, checked on MahaRERA" });
}
