import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { getDb } from "./connection";

export const MIGRATIONS_FOLDER = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

/** Apply all migrations to DATABASE_URL through the shared connection (tests and scripts). */
export async function migrateDb(url: string): Promise<void> {
  const db = await getDb(url);
  if (url.startsWith("pglite:")) {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(db as never, { migrationsFolder: MIGRATIONS_FOLDER });
  } else {
    const { migrate } = await import("drizzle-orm/neon-http/migrator");
    await migrate(db as never, { migrationsFolder: MIGRATIONS_FOLDER });
  }
}
