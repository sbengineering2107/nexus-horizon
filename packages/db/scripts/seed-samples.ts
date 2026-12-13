/**
 * Load the fictional sample projects into a LOCAL database for development and tests:
 *
 *   DATABASE_URL=pglite:./.data/dev pnpm --filter @nh/db seed-samples
 *
 * Refuses any database that is not local, so samples can never reach Neon.
 */
import { seedSamples } from "../src/import";
import { databaseUrl } from "./env";

try {
  const report = await seedSamples(databaseUrl());
  console.log(`Seeded ${report.developers} sample developer(s) and ${report.projects} sample project(s).`);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
