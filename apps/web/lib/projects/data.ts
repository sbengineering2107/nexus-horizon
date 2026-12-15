import { cache } from "react";
import { createCatalogStore, parseCatalogFile } from "@nh/db/catalog";
import sampleFile from "@nh/db/samples";
import realFile from "@nh/db/data";
import { getArea } from "@/lib/content/areas";
import { carpetRate, density, monthsSlipped, pctBooked } from "./calc";
import { awaitingRegistration } from "./format";
import type { DeveloperRecord, ProjectRecord, ProjectView } from "./types";

type Env = Record<string, string | undefined>;

/**
 * Fictional sample projects are for previews and tests only: shown when SHOW_SAMPLE_PROJECTS=1,
 * and never in a production build, whatever the setting.
 */
export function samplesAllowed(env: Env = process.env): boolean {
  return env.SHOW_SAMPLE_PROJECTS === "1" && env.VERCEL_ENV !== "production";
}

type Catalog = { projects: ProjectView[]; developers: DeveloperRecord[] };
const EMPTY: Catalog = { projects: [], developers: [] };

function toView(p: ProjectRecord, devName: string): ProjectView {
  const area = getArea(p.area);
  // Ranges cover what a buyer can still book; sold-out types count only if everything is sold out.
  const available = p.prices.rows.filter((r) => !r.soldOut);
  const rows = available.length ? available : p.prices.rows;
  const rates = rows.map((r) => carpetRate(r.price, r.carpetSqft) ?? 0);
  return {
    ...p,
    developerName: devName,
    areaName: area?.name ?? p.area,
    civicBody: area?.civicBody ?? "Mixed",
    priceMin: Math.min(...rows.map((r) => r.price)),
    priceMax: Math.max(...rows.map((r) => r.priceMax ?? r.price)),
    rateMin: Math.min(...rates),
    rateMax: Math.max(...rates),
    bhks: [...new Set(p.prices.rows.map((r) => r.bhk))].sort((a, b) => a - b),
    carpetMin: Math.min(...rows.map((r) => r.carpetSqft)),
    carpetMax: Math.max(...rows.map((r) => r.carpetSqftMax ?? r.carpetSqft)),
    slip: p.rera.originalCompletion && p.rera.currentCompletion ? monthsSlipped(p.rera.originalCompletion, p.rera.currentCompletion) : null,
    ...possessionOf(p),
    booked: p.rera.unitsBooked !== undefined && p.rera.unitsTotal ? pctBooked(p.rera.unitsBooked, p.rera.unitsTotal) : null,
    densityPerAcre: p.building?.units && p.building.landAcres ? density(p.building.units, p.building.landAcres) : null,
  };
}

/** When to expect possession, from the best source we have. */
function possessionOf(p: ProjectRecord): { possession: string | null; possessionLatest: string | null } {
  const towerDates = p.towers
    .filter((t) => t.status !== "sold-out" && t.possession)
    .map((t) => t.possession!)
    .sort();
  if (p.rera.currentCompletion) return { possession: p.rera.currentCompletion, possessionLatest: null };
  if (towerDates.length) {
    const first = towerDates[0]!;
    const last = towerDates.at(-1)!;
    return { possession: first, possessionLatest: last !== first ? last : null };
  }
  return { possession: p.developerPossession ?? null, possessionLatest: null };
}

/** Postgres "relation does not exist" (42P01), possibly wrapped by Drizzle as the error's cause. */
function isMissingTable(error: unknown): boolean {
  for (let e = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === "42P01") return true;
  }
  return false;
}

function toCatalog(projects: ProjectRecord[], developers: DeveloperRecord[]): Catalog {
  const names = new Map(developers.map((d) => [d.slug, d.name]));
  return {
    projects: projects.map((p) => toView(p, names.get(p.developer) ?? "")).sort((a, b) => a.name.localeCompare(b.name)),
    developers,
  };
}

/**
 * A Vercel preview link with SHOW_SAMPLE_PROJECTS=1 shows the fictional samples straight from the
 * sample file, so the listing can be reviewed without putting fake projects in the real database.
 */
function samplePreview(env: Env): boolean {
  return env.VERCEL_ENV === "preview" && samplesAllowed(env);
}

async function fetchCatalog(url: string): Promise<Catalog> {
  const store = await createCatalogStore(url);
  let projects, developers;
  try {
    [projects, developers] = await Promise.all([store.listProjects(), store.listDevelopers()]);
  } catch (error) {
    // Listing tables not created yet (Vercel previews skip migrations): no listings, not a failed build.
    if (isMissingTable(error)) return EMPTY;
    throw error;
  }
  return toCatalog(projects, developers);
}

/*
 * During `next build` every page renders the header, which asks whether listings exist, so one
 * read is shared by all pages a build worker renders. At run time each render reads afresh
 * (pages are cached and refreshed hourly or on /api/revalidate, so this is a few reads an hour).
 */
const buildCache = new Map<string, Promise<Catalog>>();
const perRender = cache((url: string) => fetchCatalog(url));

/**
 * The whole catalogue from the database. No DATABASE_URL (e.g. a preview without a database)
 * means no listings. A database error is thrown, not hidden: a failed refresh keeps serving the
 * last good page instead of replacing it with an empty one.
 */
/**
 * Unlisted mode (PROJECTS_UNLISTED=1): the project pages work on the live site for anyone with the
 * address, but nothing links to them, they are not in the sitemap and every page is noindex.
 * Projects prepared in the repository's import file are shown too (drafts labelled), alongside any
 * published in the database. Never shows samples.
 */
/** The one fictional sample shown in unlisted mode, to demonstrate every part of a project page. */
export const UNLISTED_SAMPLE = "cedarleaf-residences";

export function unlistedMode(env: Env = process.env): boolean {
  return env.PROJECTS_UNLISTED === "1";
}

async function loadCatalog(env: Env): Promise<Catalog> {
  const base = await loadBase(env);
  if (!unlistedMode(env) || samplePreview(env)) return base;
  const real = parseCatalogFile(realFile);
  const inDb = new Set(base.projects.map((p) => p.slug));
  const devs = new Set(base.developers.map((d) => d.slug));
  const extra = real.projects.filter((p) => !inDb.has(p.slug)).map((p) => ({ ...p, published: true, draft: !p.published }));
  const samples = parseCatalogFile(sampleFile);
  const sample = samples.projects.filter((p) => p.slug === UNLISTED_SAMPLE && !inDb.has(p.slug));
  const sampleDevs = samples.developers.filter((d) => sample.some((p) => p.developer === d.slug));
  const merged = toCatalog([...extra, ...sample], [...base.developers, ...[...real.developers, ...sampleDevs].filter((d) => !devs.has(d.slug))]);
  return {
    projects: [...base.projects, ...merged.projects].sort((a, b) => a.name.localeCompare(b.name)),
    developers: merged.developers,
  };
}

function loadBase(env: Env): Promise<Catalog> {
  if (samplePreview(env)) {
    // Preview links show the samples plus every project in the import file, drafts included, so
    // new projects can be reviewed before they are imported and published.
    const samples = parseCatalogFile(sampleFile);
    const real = parseCatalogFile(realFile);
    const drafts = real.projects.map((p) => ({ ...p, published: true, draft: !p.published }));
    return Promise.resolve(toCatalog([...samples.projects, ...drafts], [...samples.developers, ...real.developers]));
  }
  const url = env.DATABASE_URL;
  if (!url) return Promise.resolve(EMPTY);
  if (process.env.NEXT_PHASE === "phase-production-build") {
    let hit = buildCache.get(url);
    if (!hit) buildCache.set(url, (hit = fetchCatalog(url)));
    return hit;
  }
  return perRender(url);
}

/** Every project in the database, published or not, for content checks. */
export async function allProjectsForChecks(env: Env = process.env): Promise<ProjectView[]> {
  return (await loadCatalog(env)).projects;
}

export async function getVisibleProjects(env: Env = process.env): Promise<ProjectView[]> {
  const samples = samplesAllowed(env);
  const demo = (p: ProjectView) => unlistedMode(env) && p.slug === UNLISTED_SAMPLE;
  return (await loadCatalog(env)).projects.filter((p) => p.published && (!p.sample || samples || demo(p)));
}

/** The listing pages exist only once there is something to show. */
export async function projectsEnabled(env: Env = process.env): Promise<boolean> {
  return (await getVisibleProjects(env)).length > 0;
}

/** Whether the rest of the site links to the listings (menu, sitemap, area pages). Off in unlisted mode. */
export async function projectsListed(env: Env = process.env): Promise<boolean> {
  return !unlistedMode(env) && (await projectsEnabled(env));
}

export async function getProject(slug: string, env: Env = process.env): Promise<ProjectView | undefined> {
  return (await getVisibleProjects(env)).find((p) => p.slug === slug);
}

export async function getProjectsInArea(area: string, env: Env = process.env): Promise<ProjectView[]> {
  return (await getVisibleProjects(env)).filter((p) => p.area === area);
}

export async function getDevelopers(env: Env = process.env): Promise<DeveloperRecord[]> {
  const withProjects = new Set((await getVisibleProjects(env)).map((p) => p.developer));
  return (await loadCatalog(env)).developers.filter((d) => withProjects.has(d.slug));
}

export async function getDeveloper(slug: string, env: Env = process.env): Promise<DeveloperRecord | undefined> {
  return (await getDevelopers(env)).find((d) => d.slug === slug);
}

export async function getDeveloperProjects(slug: string, env: Env = process.env): Promise<ProjectView[]> {
  return (await getVisibleProjects(env)).filter((p) => p.developer === slug);
}

export type { ProjectView };

/**
 * The home page's "New projects in Pune" carousel: published, finished projects only (no drafts,
 * no pre-launch project still awaiting MahaRERA registration), newest first, up to 8. Empty while
 * the listings are unlisted, so the home page never links to them before they go public.
 */
export async function featuredProjects(env: Env = process.env): Promise<ProjectView[]> {
  if (!(await projectsListed(env))) return [];
  return (await getVisibleProjects(env))
    .filter((p) => !p.draft && !awaitingRegistration(p))
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.name.localeCompare(b.name))
    .slice(0, 8);
}
