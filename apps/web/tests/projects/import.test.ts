import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vitest";
import { createCatalogStore } from "@nh/db/catalog";
import { importCatalog, SAMPLES_FILE, seedSamples } from "@nh/db/import";
import { migrateDb } from "@nh/db/migrate";

const samples = JSON.parse(readFileSync(join(__dirname, "../../../../packages/db/seed/samples/catalog.json"), "utf8"));
const url = "pglite:memory";

/** A real (non-sample) copy of the sample data, as an import file would hold it. */
function realFile() {
  const f = structuredClone(samples);
  for (const d of f.developers) d.sample = false;
  for (const p of f.projects) p.sample = false;
  return f;
}

beforeAll(async () => {
  await migrateDb(url);
}, 60_000);

describe("import", () => {
  test("loads developers before projects and reports what it did", async () => {
    const report = await importCatalog(realFile(), url);
    expect(report).toMatchObject({ developers: 2, projects: 3 });
    expect(report.reviews.map((r) => r.slug).sort()).toEqual(["cedarleaf-residences", "example-greens", "riverstone-heights"]);
    const store = await createCatalogStore(url);
    expect((await store.listProjects()).every((p) => !p.sample)).toBe(true);
  });

  test("refuses sample data, so fictional projects never reach the real database", async () => {
    await expect(importCatalog(samples, url)).rejects.toThrow(/sample/i);
  });

  test("refuses the whole file when any entry is invalid, writing nothing", async () => {
    const bad = realFile();
    bad.projects[0].slug = "brand-new-project";
    bad.projects[1].prices.rows = [];
    await expect(importCatalog(bad, url)).rejects.toThrow(/projects\.1\.prices\.rows/);
    const store = await createCatalogStore(url);
    expect((await store.listProjects()).map((p) => p.slug)).not.toContain("brand-new-project");
  });

  test("the sample seed only runs against a local database", async () => {
    await expect(seedSamples("postgresql://user:pw@example.neon.tech/db")).rejects.toThrow(/local/);
  });
});

describe("review before publishing", () => {
  test("lists what is missing and warns about figures that look wrong", async () => {
    const { reviewProject } = await import("@nh/db/import");
    const f = realFile();
    const p = f.projects[0];
    delete p.take;
    delete p.commute;
    p.images = [];
    p.prices.rows[0].price = 900000; // ₹9 lakh for a 2 BHK: rate far too low
    p.prices.rows[0].priceMax = 800000; // top below bottom
    p.paymentPlan = [{ stage: "At booking", pct: 10 }, { stage: "On possession", pct: 80 }];
    const [parsed] = (await import("@nh/db/catalog")).parseCatalogFile({ projects: [p] }).projects;
    const r = reviewProject(parsed!);
    expect(r.missing).toEqual(expect.arrayContaining(["Our take", "Commute times", "Photos"]));
    expect(r.warnings.join("\n")).toMatch(/2 BHK.*per sq ft/);
    expect(r.warnings.join("\n")).toMatch(/2 BHK.*top price is below/);
    expect(r.warnings.join("\n")).toMatch(/payment plan adds up to 90%/i);
    expect(r.score).toBeLessThan(100);
  });

  test("a complete project scores 100 with no warnings", async () => {
    const { reviewProject } = await import("@nh/db/import");
    const [parsed] = (await import("@nh/db/catalog")).parseCatalogFile(realFile()).projects;
    const r = reviewProject({ ...parsed!, background: "A complete background text for the project, long enough to pass.", towers: [], paymentPlan: [] });
    expect(r.warnings).toEqual([]);
    expect(r.missing).toEqual([]);
    expect(r.score).toBe(100);
  });
});

test("the real import file is valid, and every published project shows a MahaRERA number", async () => {
  const { parseCatalogFile } = await import("@nh/db/catalog");
  const file = parseCatalogFile(JSON.parse(readFileSync(join(SAMPLES_FILE, "..", "..", "..", "data", "catalog.json"), "utf8")));
  expect(file.projects.length).toBeGreaterThan(0);
  for (const p of file.projects.filter((x) => x.published)) {
    expect(p.rera.numbers.length + p.towers.filter((t) => t.reraNumber).length, p.slug).toBeGreaterThan(0);
    expect(p.sample, p.slug).toBe(false);
  }
});
