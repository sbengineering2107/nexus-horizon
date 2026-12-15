import "server-only";
import { createCatalogStore, type CatalogStore } from "@nh/db/catalog";

let store: Promise<CatalogStore> | null = null;

/** The catalogue for the team area (all projects, drafts included). */
export function adminCatalog(): Promise<CatalogStore> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set: the team area needs the database.");
  store ??= createCatalogStore(url);
  return store;
}
