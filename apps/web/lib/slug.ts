/** URL fragment from heading or question text: "What does it cost?" → "what-does-it-cost". */
export function slugify(text: string, max = 64): string {
  const s = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/₹/g, "rs")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (s.slice(0, max).replace(/-+$/, "") || "section");
}

/** Gives repeated slugs a numeric suffix so every id on a page stays unique and stable. */
export function uniqueSlugger() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  };
}
