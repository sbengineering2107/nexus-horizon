import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/seo/og-image";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Compare Pune projects side by side";

export default function Image() {
  return ogImage({ kicker: "New projects", title: "Compare Pune projects side by side" });
}
