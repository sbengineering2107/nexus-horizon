import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vitest";
import { createCatalogStore, parseCatalogFile, type CatalogStore } from "@nh/db/catalog";
import { migrateDb } from "@nh/db/migrate";

const root = join(__dirname, "../../../../packages/db");
const samples = JSON.parse(readFileSync(join(root, "seed/samples/catalog.json"), "utf8"));

let store: CatalogStore;

beforeAll(async () => {
  const url = "pglite:memory";
  await migrateDb(url);
  store = await createCatalogStore(url);
  const file = parseCatalogFile(samples);
  for (const d of file.developers) await store.upsertDeveloper(d);
  for (const p of file.projects) await store.upsertProject(p);
}, 60_000);

describe("catalog store", () => {
  test("reads projects back with their developer, latest prices and latest MahaRERA check", async () => {
    const list = await store.listProjects();
    expect(list.map((p) => p.slug).sort()).toEqual(["cedarleaf-residences", "example-greens", "riverstone-heights"]);
    const r = list.find((p) => p.slug === "riverstone-heights")!;
    expect(r.developer).toBe("example-developers");
    expect(r.prices.asOf).toBe("2026-12-01");
    expect(r.prices.rows.map((x) => x.label)).toEqual(["2 BHK", "2 BHK large", "3 BHK"]);
    expect(r.prices.rows[1]).toMatchObject({ carpetSqft: 820, price: 10500000, soldOut: true });
    expect(r.rera).toMatchObject({ originalCompletion: "2027-12", currentCompletion: "2027-12", unitsBooked: 204, checkedOn: "2026-12-10" });
    expect(r.take.strengths).toHaveLength(3);
    expect(r.images[0]).toEqual({ url: "/project-samples/sample-tower.jpg", alt: expect.any(String), width: 1152, height: 864 });
    expect(r.sample).toBe(true);
  });

  test("developers come back with their delivery record", async () => {
    const d = (await store.listDevelopers()).find((x) => x.slug === "sample-realty")!;
    expect(d.deliveries).toEqual([
      { project: "Example Orchard", promised: "2020-12", delivered: "2022-06" },
      { project: "Example Vista", promised: "2023-06", delivered: "2024-04" },
    ]);
    expect(d.pune).toEqual({ completed: 4, ongoing: 2 });
  });

  test("a new price sheet and a new MahaRERA check are added; the old ones stay as history", async () => {
    const base = parseCatalogFile(samples).projects.find((p) => p.slug === "cedarleaf-residences")!;
    await store.upsertProject({
      ...base,
      prices: { ...base.prices, asOf: "2026-12-15", rows: [{ label: "2 BHK", bhk: 2, carpetSqft: 690, price: 7600000, soldOut: false }] },
      rera: { ...base.rera, checkedOn: "2026-12-15", currentCompletion: "2027-10", extensions: 3 },
    });
    const p = (await store.listProjects()).find((x) => x.slug === "cedarleaf-residences")!;
    expect(p.prices.asOf).toBe("2026-12-15");
    expect(p.prices.rows).toHaveLength(1);
    expect(p.rera).toMatchObject({ currentCompletion: "2027-10", extensions: 3, checkedOn: "2026-12-15" });
    const history = await store.priceHistory("cedarleaf-residences");
    expect(history.map((h) => h.asOf)).toEqual(["2026-11-20", "2026-12-15"]);
  });

  test("re-importing the same file changes nothing", async () => {
    const before = await store.listProjects();
    const file = parseCatalogFile(samples);
    await store.upsertProject(file.projects.find((p) => p.slug === "riverstone-heights")!);
    expect((await store.listProjects()).find((p) => p.slug === "riverstone-heights")).toEqual(before.find((p) => p.slug === "riverstone-heights"));
  });

  test("invalid input is refused before anything is written, with the field named", () => {
    const bad = structuredClone(samples);
    bad.projects[0].rera.originalCompletion = "Dec 2027";
    expect(() => parseCatalogFile(bad)).toThrow(/projects\.0\.rera\.originalCompletion/);
  });

  test("a project whose developer is missing is refused", async () => {
    const p = parseCatalogFile(samples).projects[0]!;
    await expect(store.upsertProject({ ...p, slug: "orphan", developer: "no-such-developer" })).rejects.toThrow(/no-such-developer/);
  });
});
