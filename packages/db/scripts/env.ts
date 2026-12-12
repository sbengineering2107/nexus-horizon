import { existsSync } from "node:fs";
import { join } from "node:path";

/** DATABASE_URL from the environment, or from apps/web/.env.local when run from the repo. */
export function databaseUrl(): string {
  if (!process.env.DATABASE_URL) {
    const file = join(import.meta.dirname, "..", "..", "..", "apps", "web", ".env.local");
    if (existsSync(file)) process.loadEnvFile(file);
  }
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set. Put it in apps/web/.env.local or pass it on the command line.");
    process.exit(1);
  }
  return url;
}
