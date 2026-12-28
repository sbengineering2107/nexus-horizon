/*
 * "Preferred areas" on the consultation form. Every pick is sent and stored as one text value,
 * "Baner, Wakad", in the lead's existing `area` column; the CRM splits it on the comma.
 */

/** nearby holds names, not slugs; suits is the guide's "who it suits" line. */
export type AreaOption = { name: string; nearby: string[]; suits?: string };

export const MAX_AREAS = 5;
/** Shown before searching: enough to start with, few enough to keep the form short on a phone. */
export const STARTER_AREAS = ["Baner", "Balewadi", "Hinjewadi", "Wakad", "Kharadi", "Viman Nagar", "Hadapsar"];

export const splitAreas = (value: string | undefined): string[] =>
  [...new Set((value ?? "").split(",").map((a) => a.trim()).filter(Boolean))];

/** Neighbours of the picked areas, taken in turn so each pick is represented; never one already on screen. */
export function nearbyAreas(picked: string[], areas: AreaOption[], shown: string[] = picked, limit = 3): string[] {
  const lists = picked.map((p) => areas.find((a) => a.name === p)?.nearby ?? []);
  const out: string[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) {
    for (const l of lists) {
      const name = l[i];
      if (name && !shown.includes(name) && !out.includes(name)) out.push(name);
    }
  }
  return out.slice(0, limit);
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function searchAreas(query: string, areas: AreaOption[], limit = 6): string[] {
  const q = norm(query);
  if (!q) return [];
  return areas
    .map((a) => a.name)
    .filter((n) => norm(n).includes(q))
    .sort((a, b) => Number(norm(b).startsWith(q)) - Number(norm(a).startsWith(q)))
    .slice(0, limit);
}
