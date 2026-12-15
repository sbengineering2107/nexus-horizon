import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createCatalogStore, type CatalogStore } from "@nh/db/catalog";

/**
 * The CRM (crm.nexushorizonadvisors.com) manages projects through these endpoints, so the
 * website stays the one place that validates project data and refreshes its pages.
 *
 * Every request carries `Authorization: Bearer $CRM_API_SECRET` (the same value set in both Vercel
 * projects) plus the signed-in CRM user as `x-crm-user` (email) and `x-crm-role` (admin | advisor).
 * Without CRM_API_SECRET the endpoints are off (404).
 */
export type CrmCaller = { user: string; role: "admin" | "advisor" };

export function crmCaller(request: Request): CrmCaller | Response {
  const secret = process.env.CRM_API_SECRET;
  if (!secret) return Response.json({ error: "Not found" }, { status: 404 });
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = request.headers.get("x-crm-user")?.trim() || "crm";
  const role = request.headers.get("x-crm-role") === "admin" ? "admin" : "advisor";
  return { user, role };
}

export function adminOnly(c: CrmCaller): Response | null {
  return c.role === "admin" ? null : Response.json({ error: "Only an Admin can do this." }, { status: 403 });
}

let store: Promise<CatalogStore> | null = null;
export function catalog(): Promise<CatalogStore> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  store ??= createCatalogStore(url);
  return store;
}

/** Refresh the live site after a change that affects published pages. */
export function refreshSite() {
  revalidatePath("/", "layout");
}

export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const i of issues) errors[i.path.map(String).join(".")] ??= i.message;
  return errors;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
