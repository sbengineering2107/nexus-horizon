import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { parseCatalogFile } from "@nh/db/catalog";
import { publishCheck } from "@nh/db/import";

const file = parseCatalogFile(JSON.parse(readFileSync(join(__dirname, "../../../../packages/db/data/catalog.json"), "utf8")));
const bySlug = (s: string) => structuredClone(file.projects.find((p) => p.slug === s)!);

describe("publishCheck", () => {
  test("a registered project needs its MahaRERA check before it can be published", () => {
    const r = publishCheck(bySlug("dream-velmore"));
    expect(r.canPublish).toBe(false);
    expect(r.blocking).toContain("MahaRERA check (completion dates, bookings, complaints)");
    expect(r.recommended).toEqual(expect.arrayContaining(["Our take", "Photos", "Ready reckoner rate"]));
  });

  test("with the MahaRERA check added, it can be published; recommended items don't block", () => {
    const p = bySlug("dream-velmore");
    p.rera = { ...p.rera, originalCompletion: "2030-12", currentCompletion: "2030-12", checkedOn: "2026-12-16" };
    const r = publishCheck(p);
    expect(r.blocking).toEqual([]);
    expect(r.canPublish).toBe(true);
    expect(r.recommended.length).toBeGreaterThan(0);
  });

  test("a pre-launch project can be published without a MahaRERA number or check", () => {
    const r = publishCheck(bySlug("vtp-vibrance"));
    expect(r.blocking).toEqual([]);
    expect(r.canPublish).toBe(true);
  });

  test("a registered project without any MahaRERA number is blocked", () => {
    const p = bySlug("dream-velmore");
    p.rera = { numbers: [] };
    expect(publishCheck(p).blocking).toContain("MahaRERA registration number");
  });

  test("figures that look like typos block publishing", () => {
    const p = bySlug("vtp-vibrance");
    p.prices.rows[0]!.price = 600000;
    expect(publishCheck(p).blocking.join(" ")).toMatch(/per sq ft looks wrong/);
  });

  test("background and address are required", () => {
    const p = bySlug("vtp-vibrance");
    delete p.background;
    expect(publishCheck(p).blocking).toContain("Project background");
  });
});
