import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, expect, test } from "vitest";
import { getDb } from "@nh/db";
import { importCatalog } from "@nh/db/import";

const url = "pglite:memory";
type Row = Record<string, unknown>;
let rows: Row[];

beforeAll(async () => {
  const file = JSON.parse(readFileSync(join(__dirname, "../../../../packages/db/data/catalog.json"), "utf8"));
  await importCatalog(file, url);
  // The exact query the CRM runs (nexus-horizon-crm lib/projects.ts), against the view.
  const db = await getDb(url);
  const res = await db.execute(
    `SELECT slug, name, developer, area, project_type::text AS project_type, status::text AS status, possession_date,
                    price_min, price_max, configurations, rera_number, url
             FROM public.project_matching WHERE is_active ORDER BY name LIMIT 2000`,
  );
  rows = (res as unknown as { rows: Row[] }).rows;
}, 60_000);

test("the CRM's matching query works on the view and sees only published projects", () => {
  // Kumar Parth Towers and Dream Velmore are marked published in the file; the two pre-launch drafts are not.
  expect(rows.map((r) => r.slug).sort()).toEqual(["dream-velmore", "kumar-parth-towers"]);
});

test("each row has the fields the CRM's matching needs", () => {
  const k = rows.find((r) => r.slug === "kumar-parth-towers")!;
  expect(k).toMatchObject({ name: "Kumar Parth Towers", developer: "Kumar World", area: "Baner", project_type: "residential", status: "under-construction" });
  expect(Number(k.price_min)).toBe(11300000);
  expect(Number(k.price_max)).toBe(28100000);
  expect(String(k.possession_date)).toMatch(/2027-12-01|Dec 01 2027/);
  expect(k.rera_number).toBe("P52100047987");
  expect(k.url).toBe("https://www.nexushorizonadvisors.com/projects/kumar-parth-towers");
  const configs = k.configurations as { label: string; priceMin: number; priceMax: number; carpetSqftMin: number }[];
  expect(configs[0]).toEqual({ label: "2 BHK", carpetSqftMin: 774, carpetSqftMax: 774, priceMin: 11300000, priceMax: 11700000 });
});
