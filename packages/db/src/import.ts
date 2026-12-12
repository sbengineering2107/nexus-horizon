import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createCatalogStore, parseCatalogFile } from "./catalog";
import { MIGRATIONS_FOLDER, migrateDb } from "./migrate";

export type ImportReport = { developers: number; projects: number };

/**
 * Validate a catalogue file and upsert it: developers first, then projects. The whole file is
 * checked before anything is written. Re-running the same file is safe (it changes nothing),
 * so if the connection drops part-way, run it again.
 */
export async function importCatalog(data: unknown, url: string, opts: { allowSamples?: boolean } = {}): Promise<ImportReport> {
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
  return { developers: file.developers.length, projects: file.projects.length };
}

export const SAMPLES_FILE = join(MIGRATIONS_FOLDER, "..", "seed", "samples", "catalog.json");

/** Load the fictional sample projects. Only for local databases (pglite:), never Neon. */
export async function seedSamples(url: string): Promise<ImportReport> {
  if (!url.startsWith("pglite:")) {
    throw new Error("Sample projects can only be seeded into a local database (DATABASE_URL=pglite:...).");
  }
  return importCatalog(JSON.parse(readFileSync(SAMPLES_FILE, "utf8")), url, { allowSamples: true });
}
