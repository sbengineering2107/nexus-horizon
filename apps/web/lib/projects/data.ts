import { developers, projects } from "#site/content";
import { getArea } from "@/lib/content/areas";
import { carpetRate, density, monthsSlipped, pctBooked } from "./calc";
import type { DeveloperRecord, ProjectRecord, ProjectView } from "./types";

type Env = Record<string, string | undefined>;

/**
 * Fictional sample projects are for previews and tests only: shown when SHOW_SAMPLE_PROJECTS=1,
 * and never in a production build, whatever the setting.
 */
export function samplesAllowed(env: Env = process.env): boolean {
  return env.SHOW_SAMPLE_PROJECTS === "1" && env.VERCEL_ENV !== "production";
}

const devBySlug = new Map((developers as DeveloperRecord[]).map((d) => [d.slug, d]));

function toView(p: ProjectRecord): ProjectView {
  const area = getArea(p.area);
  // Ranges cover what a buyer can still book; sold-out types count only if everything is sold out.
  const available = p.prices.rows.filter((r) => !r.soldOut);
  const rows = available.length ? available : p.prices.rows;
  const rates = rows.map((r) => carpetRate(r.price, r.carpetSqft) ?? 0);
  return {
    ...p,
    developerName: devBySlug.get(p.developer)?.name ?? "",
    areaName: area?.name ?? p.area,
    civicBody: area?.civicBody ?? "Mixed",
    priceMin: Math.min(...rows.map((r) => r.price)),
    priceMax: Math.max(...rows.map((r) => r.price)),
    rateMin: Math.min(...rates),
    rateMax: Math.max(...rates),
    bhks: [...new Set(p.prices.rows.map((r) => r.bhk))].sort((a, b) => a - b),
    carpetMin: Math.min(...rows.map((r) => r.carpetSqft)),
    carpetMax: Math.max(...rows.map((r) => r.carpetSqft)),
    slip: monthsSlipped(p.rera.originalCompletion, p.rera.currentCompletion),
    booked: p.rera.unitsBooked !== undefined && p.rera.unitsTotal ? pctBooked(p.rera.unitsBooked, p.rera.unitsTotal) : null,
    densityPerAcre: density(p.building.units, p.building.landAcres),
  };
}

const views = (projects as ProjectRecord[]).map(toView).sort((a, b) => a.name.localeCompare(b.name));

/** Every project file, published or not, for content checks. */
export function allProjectsForChecks(): ProjectView[] {
  return views;
}

export function getVisibleProjects(env: Env = process.env): ProjectView[] {
  const samples = samplesAllowed(env);
  return views.filter((p) => p.published && (!p.sample || samples));
}

/** The listings section exists (nav, sitemap, pages) only once there is something to show. */
export function projectsEnabled(env: Env = process.env): boolean {
  return getVisibleProjects(env).length > 0;
}

export function getProject(slug: string, env: Env = process.env): ProjectView | undefined {
  return getVisibleProjects(env).find((p) => p.slug === slug);
}

export function getProjectsInArea(area: string, env: Env = process.env): ProjectView[] {
  return getVisibleProjects(env).filter((p) => p.area === area);
}

export function getDevelopers(env: Env = process.env): DeveloperRecord[] {
  const withProjects = new Set(getVisibleProjects(env).map((p) => p.developer));
  return (developers as DeveloperRecord[]).filter((d) => withProjects.has(d.slug));
}

export function getDeveloper(slug: string, env: Env = process.env): DeveloperRecord | undefined {
  return getDevelopers(env).find((d) => d.slug === slug);
}

export function getDeveloperProjects(slug: string, env: Env = process.env): ProjectView[] {
  return getVisibleProjects(env).filter((p) => p.developer === slug);
}
