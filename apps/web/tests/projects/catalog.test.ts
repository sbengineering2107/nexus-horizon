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
    expect(r.take?.strengths).toHaveLength(3);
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

describe("projects with towers, pre-launch status and missing details", () => {
  const minimal = {
    slug: "test-prelaunch",
    name: "Test Prelaunch",
    developer: "sample-realty",
    area: "balewadi",
    address: "Near the riverside road, Balewadi, Pune",
    status: "pre-launch",
    summary: "A pre-launch project with only a price list so far, used to test that nothing else is required.",
    background: "Phase 3 of a larger township. Expression-of-interest tokens are open; MahaRERA details are awaited for the new towers.",
    highlights: ["Riverside location", "Double-balcony 3 BHK"],
    rera: { numbers: [] },
    prices: {
      asOf: "2026-12-15",
      source: "Developer launch message",
      priceType: "launch",
      rows: [
        { label: "3 BHK", bhk: 3, carpetSqft: 1162, carpetSqftMax: 1218, price: 19900000, tower: "Phase 3" },
        { label: "4 BHK", bhk: 4, carpetSqft: 1700, price: 26900000, priceMax: 28100000, tower: "C3" },
      ],
    },
    towers: [
      { name: "C1", reraNumber: "P52100047987", possession: "2027-12", status: "available" },
      { name: "Verve", status: "sold-out", note: "All flats sold" },
    ],
    booking: { tokens: [{ label: "Gold token", amount: 72000 }], note: "Refundable as per developer terms" },
    paymentPlan: [
      { stage: "At booking", pct: 10 },
      { stage: "On agreement", pct: 90 },
    ],
    conditions: ["Maintenance of ₹5 per sq ft for 18 months is paid in advance at possession."],
    updated: "2026-12-15",
  };

  test("only the essentials are required, and everything round-trips", async () => {
    const file = parseCatalogFile({ developers: [], projects: [minimal] });
    await store.upsertProject(file.projects[0]!);
    const p = (await store.listProjects()).find((x) => x.slug === "test-prelaunch")!;
    expect(p.status).toBe("pre-launch");
    expect(p.rera).toEqual({ numbers: [] });
    expect(p.take).toBeUndefined();
    expect(p.building).toBeUndefined();
    expect(p.prices.priceType).toBe("launch");
    expect(p.prices.rows[0]).toMatchObject({ carpetSqftMax: 1218, tower: "Phase 3" });
    expect(p.prices.rows[1]).toMatchObject({ priceMax: 28100000 });
    expect(p.towers).toEqual(minimal.towers);
    expect(p.booking).toEqual(minimal.booking);
    expect(p.paymentPlan).toEqual(minimal.paymentPlan);
    expect(p.conditions).toEqual(minimal.conditions);
    expect(p.background).toBe(minimal.background);
    expect(p.highlights).toEqual(minimal.highlights);
  });

  test("a partial MahaRERA record is refused: the original and current dates and the check date go together", () => {
    const bad = { ...minimal, rera: { numbers: ["P1"], originalCompletion: "2027-12" } };
    expect(() => parseCatalogFile({ projects: [bad] })).toThrow(/rera/);
  });
});

test("team workflow: review status and publishing are tracked per project", async () => {
  await store.setReviewStatus("riverstone-heights", "ready");
  await store.setPublished("riverstone-heights", false);
  const r = (await store.adminSummaries()).find((x) => x.slug === "riverstone-heights")!;
  expect(r).toMatchObject({ reviewStatus: "ready", published: false });
  expect((await store.listProjects()).find((x) => x.slug === "riverstone-heights")!.published).toBe(false);
  await store.setPublished("riverstone-heights", true);
});

describe("ready reckoner rate", () => {
  test("is stored and read back with the project", async () => {
    const c = (await store.listProjects()).find((p) => p.slug === "cedarleaf-residences")!;
    expect(c.readyReckoner).toEqual({ ratePerSqm: 61500, zone: "Sample zone 4/1", surveyNumbers: "S. No. 00/0 (sample)", year: "2026-27", checkedOn: "2026-12-10", source: "IGR Maharashtra e-ASR" });
  });

  test("a rate that looks like a per sq ft figure is refused", () => {
    const bad = structuredClone(samples);
    const c = bad.projects.find((p: { slug: string }) => p.slug === "cedarleaf-residences");
    c.readyReckoner.ratePerSqm = 6500;
    expect(() => parseCatalogFile(bad)).toThrow(/readyReckoner\.ratePerSqm/);
  });
});
