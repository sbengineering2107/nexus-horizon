import { getDb } from "./connection";
import { leads, type NewLead } from "./schema";

export * from "./schema";
export { getDb } from "./connection";

/** The only database operation the site needs in Phase 1. Injected so tests can fake failures. */
export type LeadStore = { insertLead(lead: NewLead): Promise<void> };

/**
 * Lead store for a DATABASE_URL (Neon in production, PGlite locally and in tests).
 * Migrations are applied separately by scripts/migrate.mjs.
 */
export async function createLeadStore(url: string): Promise<LeadStore> {
  const db = await getDb(url);
  return { insertLead: async (lead) => void (await db.insert(leads).values(lead)) };
}
