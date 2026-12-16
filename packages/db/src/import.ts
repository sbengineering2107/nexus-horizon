import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createCatalogStore, parseCatalogFile, type ProjectInput } from "./catalog";
import { MIGRATIONS_FOLDER, migrateDb } from "./migrate";

export type ImportReport = { developers: number; projects: number };

export type ProjectReview = { slug: string; score: number; missing: string[]; warnings: string[] };

/** ₹ per sq ft of carpet outside this range almost always means a typo in the price or area (Pune, 2026). */
const RATE_SANE = { min: 3_000, max: 60_000 };

/**
 * What a project page will lack, and figures that look wrong, so they can be fixed before the
 * project is published. Missing parts are fine (the page hides them); warnings need a look.
 */
export function reviewProject(p: ProjectInput): ProjectReview {
  const parts: [string, boolean][] = [
    ["Project background", Boolean(p.background)],
    ["MahaRERA check (dates, bookings, complaints)", Boolean(p.rera.checkedOn)],
    ["Our take", Boolean(p.take)],
    ["Project facts (land, towers, flats)", Boolean(p.building)],
    ["Commute times", Boolean(p.commute)],
    ["Photos", p.images.length > 0],
    ["Amenities", p.amenities.length > 0],
    ["Ready reckoner rate", Boolean(p.readyReckoner)],
  ];
  const missing = parts.filter(([, ok]) => !ok).map(([name]) => name);
  const warnings: string[] = [];
  for (const r of p.prices.rows) {
    const rate = r.price / (r.carpetSqftMax ?? r.carpetSqft);
    if (rate < RATE_SANE.min || rate > RATE_SANE.max) {
      warnings.push(`${r.label}: ₹${Math.round(rate).toLocaleString("en-IN")} per sq ft looks wrong; check the price and carpet area.`);
    }
    if (r.priceMax !== undefined && r.priceMax < r.price) warnings.push(`${r.label}: the top price is below the starting price.`);
    if (r.carpetSqftMax !== undefined && r.carpetSqftMax < r.carpetSqft) warnings.push(`${r.label}: the larger carpet area is below the smaller one.`);
  }
  if (p.paymentPlan.length) {
    const total = Math.round(p.paymentPlan.reduce((s, x) => s + x.pct, 0) * 10) / 10;
    if (total !== 100) warnings.push(`The payment plan adds up to ${total}%, not 100%.`);
  }
  if (p.published && p.rera.numbers.length === 0 && p.towers.every((t) => !t.reraNumber)) {
    warnings.push("Published without any MahaRERA number. Projects must show their registration to be advertised.");
  }
  if (p.status !== "pre-launch" && !p.rera.checkedOn) warnings.push(`Status is "${p.status}" but there is no MahaRERA check yet.`);
  const score = Math.round(((parts.length - missing.length) / parts.length) * 100);
  return { slug: p.slug, score, missing, warnings };
}

/**
 * Validate a catalogue file and upsert it: developers first, then projects. The whole file is
 * checked before anything is written. Re-running the same file is safe (it changes nothing),
 * so if the connection drops part-way, run it again.
 */
export async function importCatalog(
  data: unknown,
  url: string,
  opts: { allowSamples?: boolean } = {},
): Promise<ImportReport & { reviews: ProjectReview[] }> {
  const file = parseCatalogFile(data);
  if (!opts.allowSamples) {
    const samples = [...file.developers, ...file.projects].filter((x) => x.sample).map((x) => x.slug);
    if (samples.length) {
      throw new Error(`Refusing to import sample (fictional) entries: ${samples.join(", ")}. Set "sample": false for real data.`);
    }
  }
  await migrateDb(url);
  const store = await createCatalogStore(url);
  for (const d of file.developers) await store.upsertDeveloper(d);
  for (const p of file.projects) await store.upsertProject(p);
  return { developers: file.developers.length, projects: file.projects.length, reviews: file.projects.map(reviewProject) };
}

export const SAMPLES_FILE = join(MIGRATIONS_FOLDER, "..", "seed", "samples", "catalog.json");

/** Load the fictional sample projects. Only for local databases (pglite:), never Neon. */
export async function seedSamples(url: string): Promise<ImportReport & { reviews: ProjectReview[] }> {
  if (!url.startsWith("pglite:")) {
    throw new Error("Sample projects can only be seeded into a local database (DATABASE_URL=pglite:...).");
  }
  return importCatalog(JSON.parse(readFileSync(SAMPLES_FILE, "utf8")), url, { allowSamples: true });
}

export type PublishCheck = { canPublish: boolean; blocking: string[]; recommended: string[] };

/** Suggested but never required: many projects are pre-launch or under construction, with no photos yet. */
const OPTIONAL_TO_PUBLISH = ["Photos"];

/**
 * What stops a project going live. Rule (Suyash, 16 Dec 2026): a project is published only when
 * everything its page shows is filled in: background, MahaRERA number and check, our take,
 * project facts, commute times, amenities and the ready reckoner rate. Photos are optional
 * (Suyash, 17 Dec 2026) and listed in `recommended` when missing. Pre-launch projects can go live without the
 * MahaRERA number and check (their pages say registration is awaited). Figures that look like
 * typos always block.
 */
export function publishCheck(p: ProjectInput): PublishCheck {
  const review = reviewProject(p);
  const blocking: string[] = [];
  const preLaunch = p.status === "pre-launch";
  const recommended: string[] = [];
  for (const m of review.missing) {
    if (OPTIONAL_TO_PUBLISH.includes(m)) recommended.push(m);
    else if (m.startsWith("MahaRERA check")) {
      if (!preLaunch) blocking.push("MahaRERA check (completion dates, bookings, complaints)");
    } else blocking.push(m);
  }
  if (!preLaunch && p.rera.numbers.length === 0 && p.towers.every((t) => !t.reraNumber)) blocking.push("MahaRERA registration number");
  const NOT_BLOCKING = [/^Published without any MahaRERA number/, /^Status is ".*" but there is no MahaRERA check/];
  blocking.push(...review.warnings.filter((w) => !NOT_BLOCKING.some((re) => re.test(w))));
  return { canPublish: blocking.length === 0, blocking, recommended };
}
