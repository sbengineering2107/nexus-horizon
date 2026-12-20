import { uniqueSlugger } from "@/lib/slug";

export type TocItem = { id: string; title: string };

/** Plain text of a markdown heading: links, emphasis and code markers removed. */
export function plainHeading(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * "On this page" entries from an article's own H2 headings (not forms or recommendation cards).
 * IDs use the same slugger, in the same order, as the rendered headings, so links always match.
 */
export function tocFromMarkdown(raw: string): TocItem[] {
  const slug = uniqueSlugger();
  const items: TocItem[] = [];
  let fenced = false;
  for (const line of raw.split("\n")) {
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const m = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (m && m[1]) {
      const title = plainHeading(m[1]);
      items.push({ id: slug(title), title });
    }
  }
  return items;
}
