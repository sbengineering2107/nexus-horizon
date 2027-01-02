import { isOfficialSource } from "./official-sources";

/**
 * A guide's non-official references: portals, research, news and commentary that readers can use to
 * trace a figure. Kept apart from the official-sources group (lib/content/official-sources.ts) so
 * secondary material is never presented as a government source. Each entry in a guide's frontmatter is
 * chosen by hand after checking the page against the text; the longer `sources` list stays as the research record.
 */
export const REFERENCE_KINDS = ["listing", "research", "institution", "news", "commentary", "encyclopedia"] as const;
export type ReferenceKind = (typeof REFERENCE_KINDS)[number];

export type Reference = {
  url: string;
  publisher: string;
  title: string;
  kind: ReferenceKind;
  /** What the page backs up in the guide, with its period, basis or limits where they matter. */
  supports: string;
};

/** Group headings, in display order. The same labels are used on the page and in llms-full.txt. */
export const KIND_LABEL: Record<ReferenceKind, string> = {
  listing: "Listing prices (asking prices, not completed sales)",
  research: "Market research (estimates and averages)",
  institution: "Public institutions",
  news: "News reports",
  commentary: "Legal, finance and property commentary",
  encyclopedia: "General reference",
};

/** Only public https pages: no credentials, custom ports, bare IP addresses or local hosts. */
export function isPublicHttpsUrl(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return false;
  // A public hostname ends in a letters-only (or punycode) top-level domain, which also rules out IPs.
  return /^(?:[a-z0-9-]+\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)$/.test(u.hostname) && !/\.(?:local|localhost|internal|test)$/.test(u.hostname);
}

/** Same page regardless of host case, "www.", fragment or trailing slash. */
const pageKey = (url: string) => {
  const u = new URL(url);
  return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}${u.search}`;
};

/** Safe, de-duplicated references with official pages left out (they belong to the official group). */
export function independentReferences(refs: Reference[]): Reference[] {
  const seen = new Set<string>();
  return refs.filter((r) => {
    if (!isPublicHttpsUrl(r.url) || isOfficialSource(r.url)) return false;
    const key = pageKey(r.url);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** References grouped under their labels, in display order; empty groups are left out. */
export function referenceGroups(refs: Reference[]): { kind: ReferenceKind; label: string; items: Reference[] }[] {
  const list = independentReferences(refs);
  return REFERENCE_KINDS.map((kind) => ({ kind, label: KIND_LABEL[kind], items: list.filter((r) => r.kind === kind) })).filter(
    (g) => g.items.length > 0,
  );
}
