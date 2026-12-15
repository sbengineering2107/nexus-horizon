/**
 * Load developers and projects from a JSON file into the database.
 *
 *   pnpm --filter @nh/db import-catalog path/to/file.json
 *
 * The file holds { "developers": [...], "projects": [...] } in the format of
 * seed/samples/catalog.json (see docs/projects-data.md). Everything is checked before anything is
 * written; re-running a file is safe. If SITE_URL and REVALIDATE_SECRET are set, the live pages
 * are refreshed straight away; otherwise they refresh on their own within the hour.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { importCatalog } from "../src/import";
import { databaseUrl } from "./env";

const path = process.argv[2];
if (!path) {
  console.error("Usage: pnpm --filter @nh/db import-catalog <file.json>");
  process.exit(1);
}
const url = databaseUrl();

try {
  const report = await importCatalog(JSON.parse(readFileSync(resolve(process.env.INIT_CWD ?? process.cwd(), path), "utf8")), url);
  console.log(`Imported ${report.developers} developer(s) and ${report.projects} project(s).\n`);
  for (const r of report.reviews) {
    console.log(`${r.slug}: ${r.score}% complete`);
    for (const m of r.missing) console.log(`  missing: ${m}`);
    for (const w of r.warnings) console.log(`  CHECK:   ${w}`);
  }
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

const site = process.env.SITE_URL;
const secret = process.env.REVALIDATE_SECRET;
if (site && secret) {
  const res = await fetch(new URL("/api/revalidate", site), { method: "POST", headers: { authorization: `Bearer ${secret}` } });
  console.log(res.ok ? "Live pages refreshed." : `Could not refresh live pages (HTTP ${res.status}); they update within the hour.`);
} else {
  console.log("Live pages will show the change within the hour.");
}
