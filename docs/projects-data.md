# Project listings: where the data lives and how it gets in

The New Projects pages (`/projects`, `/projects/<slug>`, `/developers/<slug>`, the compare page
and the "New projects in <area>" blocks) read **only from the database** (Neon in production).

## Tables

| Table | One row per | History |
|---|---|---|
| `developers` | developer | — |
| `developer_deliveries` | past Pune project of a developer (promised vs delivered, from MahaRERA) | restated in full on each import |
| `projects` | project (descriptive facts, our take, amenities, photos…) | — |
| `project_prices` | flat type per price-sheet date | a new `asOf` date adds a sheet; old sheets stay |
| `project_rera_checks` | MahaRERA check per date | a new `checkedOn` date adds a check; old ones stay |

Pages show the latest price sheet and latest MahaRERA check.

## Adding or updating a project

1. Suyash shares developer material (brochure, price sheet, MahaRERA page). Claude extracts the
   details into a JSON file in the format of `packages/db/seed/samples/catalog.json`
   (`{ "developers": [...], "projects": [...] }`), with `"sample": false`.
   Set `"published": true` only when the project should appear on the site.
2. Run, from the repo on the Mac (DATABASE_URL comes from `apps/web/.env.local`):

   ```sh
   pnpm --filter @nh/db import-catalog ~/Work/<file>.json
   ```

   The whole file is checked first (errors name the field, e.g. `projects.0.rera.originalCompletion: use YYYY-MM`);
   nothing is written unless every entry is valid. Re-running a file is safe.
3. Pages update within the hour. For an instant refresh, also set `SITE_URL=https://www.nexushorizonadvisors.com`
   and `REVALIDATE_SECRET=<same value as in Vercel>` when running the import.

New price sheet → same project with a new `prices.asOf`. New MahaRERA check → new `rera.checkedOn`.
Same date again → that day's entry is corrected in place.

## Photos

`images[].url` is a site path (`/project-samples/...`) or an https URL. Real photos go to Vercel
Blob (`*.public.blob.vercel-storage.com` is allowed in `next.config.ts`); give their pixel `width`/`height`.

## Sample (fictional) projects

Only for local work and tests. They are refused by the import command and can only be seeded into a
local database:

```sh
DATABASE_URL=pglite:/tmp/nh-dev-db pnpm --filter @nh/db seed-samples
SHOW_SAMPLE_PROJECTS=1 DATABASE_URL=pglite:/tmp/nh-dev-db pnpm --filter @nh/web dev
```

Even if a sample got into a database, production never shows it (`samplesAllowed` in `lib/projects/data.ts`).
