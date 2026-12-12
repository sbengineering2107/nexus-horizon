import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vitest";
import { createCatalogStore } from "@nh/db/catalog";
import { importCatalog, seedSamples } from "@nh/db/import";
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
    expect(report).toEqual({ developers: 2, projects: 3 });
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
