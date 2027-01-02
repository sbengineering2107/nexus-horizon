import { describe, expect, test } from "vitest";
import { getPosts } from "@/lib/content/blog";
import { isOfficialSource } from "@/lib/content/official-sources";
import { independentReferences, isPublicHttpsUrl, KIND_LABEL, referenceGroups, type Reference } from "@/lib/content/references";

const ref = (url: string, kind: Reference["kind"] = "news"): Reference => ({ url, kind, publisher: "P", title: "Title", supports: "Supports a figure." });

describe("other references", () => {
  test("allows public https pages only", () => {
    for (const ok of ["https://housing.com/a", "https://www.Housing.com/a", "https://en.wikipedia.org/wiki/Kharadi"]) expect(isPublicHttpsUrl(ok), ok).toBe(true);
    for (const bad of [
      "http://housing.com/a",
      "javascript:alert(1)",
      "https://user:pass@housing.com/a",
      "https://127.0.0.1/a",
      "https://localhost/a",
      "https://printer.local/a",
      "https://housing.com:8443/a",
      "not a url",
    ]) {
      expect(isPublicHttpsUrl(bad), bad).toBe(false);
    }
  });

  test("drops official pages and duplicates, whatever the host's case", () => {
    const list = independentReferences([
      ref("https://www.Housing.com/prices/baner"),
      ref("https://housing.com/prices/baner/"),
      ref("https://WWW.RBI.org.in/x"),
      ref("https://housing.com/prices/wakad"),
    ]);
    expect(list.map((r) => r.url)).toEqual(["https://www.Housing.com/prices/baner", "https://housing.com/prices/wakad"]);
  });

  test("groups by kind in a fixed order and leaves empty groups out", () => {
    const groups = referenceGroups([ref("https://a.com/1", "news"), ref("https://b.com/1", "listing")]);
    expect(groups.map((g) => g.label)).toEqual([KIND_LABEL.listing, KIND_LABEL.news]);
    expect(KIND_LABEL.listing).toContain("not completed sales");
  });
});

describe("guide references", () => {
  test("every published reference is safe, unique, not official, and dated", () => {
    for (const p of getPosts()) {
      expect(independentReferences(p.references).length, p.slug).toBe(p.references.length);
      expect(p.references.some((r) => isOfficialSource(r.url)), p.slug).toBe(false);
      if (p.references.length) expect(p.referencesChecked, p.slug).toBeTruthy();
    }
  });

  test("a guide without other references has every source in the official group", () => {
    for (const p of getPosts().filter((x) => x.references.length === 0)) expect(p.sources.every(isOfficialSource), p.slug).toBe(true);
  });

  test("Baner vs Wakad links its prices and rents beside the figures", () => {
    const raw = getPosts().find((p) => p.slug === "baner-vs-wakad")!.raw;
    const rows = raw.split("\n").filter((l) => l.startsWith("| "));
    expect(rows.find((l) => l.includes("Average asking rate") && l.includes("asking prices on listings"))).toMatch(/housing\.com.*baner.*housing\.com.*wakad/);
    expect(rows.find((l) => l.includes("2BHK rent per month"))).toContain("websitemedia.anarock.com");
  });
});
