import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

const PGLITE = "pglite:";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgDatabase<PgQueryResultHKT, any>;

const cache = new Map<string, Promise<Db>>();

/**
 * One connection per DATABASE_URL per process: Neon over HTTP in production, or an embedded
 * PGlite database for local runs and tests (`pglite:./dir` or `pglite:memory`). Sharing it
 * matters for PGlite, where two instances on one folder would clash.
 */
export function getDb(url: string): Promise<Db> {
  let db = cache.get(url);
  if (!db) {
    db = open(url);
    db.catch(() => cache.delete(url)); // a failed open is retried next time
    cache.set(url, db);
  }
  return db;
}

async function open(url: string): Promise<Db> {
  if (url.startsWith(PGLITE)) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const target = url.slice(PGLITE.length);
    return drizzle(new PGlite(target === "memory" ? undefined : target)) as unknown as Db;
  }
  const { neon } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-http");
  return drizzle(neon(url)) as unknown as Db;
}
