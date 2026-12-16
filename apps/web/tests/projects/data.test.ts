import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vitest";
import { seedSamples } from "@nh/db/import";
import {
  allProjectsForChecks,
  getDevelopers,
  getProject,
  getVisibleProjects,
  projectsEnabled,
  type ProjectView,
} from "@/lib/projects/data";
import { getArea } from "@/lib/content/areas";
import { filterProjects, sortProjects } from "@/lib/projects/filter";

const DATABASE_URL = "pglite:memory";
const SHOW = { DATABASE_URL, SHOW_SAMPLE_PROJECTS: "1" };
const PROD = { DATABASE_URL, SHOW_SAMPLE_PROJECTS: "1", VERCEL_ENV: "production" };

beforeAll(async () => {
  await seedSamples(DATABASE_URL);
}, 60_000);

describe("before the listing tables exist (e.g. a preview build that skips migrations)", () => {
  test("the listings section is off instead of failing the build", async () => {
    const unmigrated = { DATABASE_URL: `pglite:${mkdtempSync(join(tmpdir(), "nh-unmigrated-"))}` };
    expect(await getVisibleProjects(unmigrated)).toEqual([]);
    expect(await getDevelopers(unmigrated)).toEqual([]);
  }, 60_000);
});

describe("on a Vercel preview link", () => {
  test("samples and import-file projects show from files when switched on, without touching the database", async () => {
    const preview = { VERCEL_ENV: "preview", SHOW_SAMPLE_PROJECTS: "1", DATABASE_URL: "postgresql://unused@example.invalid/db" };
    const list = await getVisibleProjects(preview);
    expect(list.filter((p) => p.sample).map((p) => p.slug).sort()).toEqual(["cedarleaf-residences", "example-greens", "riverstone-heights"]);
    // Projects from the import file show too, drafts marked as such.
    const vtp = list.find((p) => p.slug === "vtp-vibrance");
    expect(vtp).toMatchObject({ draft: true, sample: false });
    expect(list.find((p) => p.slug === "dream-velmore")?.draft).toBe(false);
    expect((await getDevelopers(preview)).length).toBeGreaterThanOrEqual(6);
  });

  test("not without the switch, and never in production", async () => {
    expect(await getVisibleProjects({ VERCEL_ENV: "preview" })).toEqual([]);
    expect(await getVisibleProjects({ VERCEL_ENV: "production", SHOW_SAMPLE_PROJECTS: "1" })).toEqual([]);
  });
});

describe("without a database", () => {
  test("the listings section is simply off", async () => {
    expect(await getVisibleProjects({ SHOW_SAMPLE_PROJECTS: "1" })).toEqual([]);
    expect(await projectsEnabled({ SHOW_SAMPLE_PROJECTS: "1" })).toBe(false);
  });
});

describe("which projects are visible", () => {
  test("samples are hidden by default and in production, even when switched on", async () => {
    expect((await getVisibleProjects({ DATABASE_URL })).filter((p) => p.sample)).toEqual([]);
    expect((await getVisibleProjects(PROD)).filter((p) => p.sample)).toEqual([]);
    expect(await projectsEnabled(PROD)).toBe(false);
  });

  test("samples show in testing when switched on, with derived figures", async () => {
    const list = await getVisibleProjects(SHOW);
    expect(list.map((p) => p.slug).sort()).toEqual(["cedarleaf-residences", "example-greens", "riverstone-heights"]);
    const r = (await getProject("riverstone-heights", SHOW))!;
    expect(r.developerName).toBe("Example Developers");
    expect(r.areaName).toBe("Baner");
    expect(r.priceMin).toBe(9600000);
    expect(r.priceMax).toBe(13900000);
    // The sold-out "2 BHK large" (₹12,805/sq ft) is left out of the range.
    expect(r.rateMin).toBe(Math.round(13900000 / 1080));
    expect(r.rateMax).toBe(Math.round(9600000 / 745));
    expect(r.slip).toBe(0);
    expect(r.booked).toBe(65);
    expect(r.densityPerAcre).toBe(120);
    expect((await getProject("cedarleaf-residences", SHOW))!.slip).toBe(8);
    expect(await getProject("riverstone-heights", PROD)).toBeUndefined();
  });

  test("a developer is visible only when it has a visible project", async () => {
    expect((await getDevelopers(SHOW)).map((d) => d.slug).sort()).toEqual(["example-developers", "sample-realty"]);
    expect(await getDevelopers(PROD)).toEqual([]);
  });

  test("no project slug clashes with the compare page", async () => {
    expect((await allProjectsForChecks(SHOW)).map((p) => p.slug)).not.toContain("compare");
  });

  test("every project names a real area and developer, and prices make sense", async () => {
    for (const p of await allProjectsForChecks(SHOW)) {
      expect(getArea(p.area), `${p.slug}: area ${p.area}`).not.toBeNull();
      expect(p.developerName, `${p.slug}: developer ${p.developer}`).toBeTruthy();
      expect(p.slip === null || p.slip >= 0, p.slug).toBe(true);
      if (p.rera.unitsBooked !== undefined && p.rera.unitsTotal !== undefined) {
        expect(p.rera.unitsBooked, p.slug).toBeLessThanOrEqual(p.rera.unitsTotal);
      }
    }
  });
});

describe("filtering and sorting", () => {
  let list: ProjectView[];
  beforeAll(async () => {
    list = await getVisibleProjects(SHOW);
  });
  const today = new Date("2026-12-12");

  test("filters by area, BHK, budget, developer, status and possession", () => {
    expect(filterProjects(list, { area: "baner" }, today).map((p) => p.slug)).toEqual(["riverstone-heights"]);
    expect(filterProjects(list, { bhk: 3, budgetMax: 1_10_00_000 }, today).map((p) => p.slug)).toEqual(["cedarleaf-residences"]);
    expect(filterProjects(list, { developer: "example-developers" }, today).length).toBe(2);
    expect(filterProjects(list, { status: "ready" }, today).map((p) => p.slug)).toEqual(["example-greens"]);
    expect(filterProjects(list, { possession: "ready" }, today).map((p) => p.slug)).toEqual(["example-greens"]);
    expect(filterProjects(list, { possession: "within-1y" }, today).map((p) => p.slug).sort()).toEqual(["cedarleaf-residences", "riverstone-heights"]);
    expect(filterProjects(list, { possession: "1-3y" }, today)).toEqual([]);
    expect(filterProjects(list, { hideSlipped: true }, today).map((p) => p.slug)).not.toContain("cedarleaf-residences");
  });

  test("budget keeps a project when any flat type fits", () => {
    expect(filterProjects(list, { budgetMax: 75_00_000 }, today).map((p) => p.slug)).toEqual(["cedarleaf-residences"]);
  });

  test("sorts by price, carpet rate, possession and least delay", () => {
    expect(sortProjects(list, "price").map((p) => p.slug)[0]).toBe("cedarleaf-residences");
    expect(sortProjects(list, "rate").map((p) => p.slug)[0]).toBe("cedarleaf-residences");
    expect(sortProjects(list, "possession").map((p) => p.slug)[0]).toBe("example-greens");
    expect(sortProjects(list, "delay").map((p) => p.slug).at(-1)).toBe("cedarleaf-residences");
  });
});

describe("unlisted on the live site (PROJECTS_UNLISTED=1)", () => {
  const UNLISTED = { VERCEL_ENV: "production", PROJECTS_UNLISTED: "1" };

  test("the prepared projects are reachable by address, drafts labelled, plus one labelled sample", async () => {
    const list = await getVisibleProjects(UNLISTED);
    expect(list.map((p) => p.slug).sort()).toEqual(["cedarleaf-residences", "dream-velmore", "kumar-parth-towers", "mantra-meridian", "vtp-vibrance"]);
    expect(list.find((p) => p.slug === "vtp-vibrance")?.draft).toBe(true);
    expect(list.filter((p) => p.sample).map((p) => p.slug)).toEqual(["cedarleaf-residences"]);
    expect((await getDevelopers(UNLISTED)).map((d) => d.slug)).toContain("sample-realty");
  });

  test("the sample shows every part of the page: towers, payment plan, conditions, MahaRERA check", async () => {
    const c = (await getProject("cedarleaf-residences", UNLISTED))!;
    expect(c.towers.length).toBeGreaterThan(1);
    expect(c.paymentPlan.reduce((s, x) => s + x.pct, 0)).toBe(100);
    expect(c.conditions.length).toBeGreaterThan(0);
    expect(c.background).toBeTruthy();
    expect(c.slip).toBe(8);
  });

  test("without unlisted mode, production still shows no samples", async () => {
    expect((await getVisibleProjects({ VERCEL_ENV: "production", SHOW_SAMPLE_PROJECTS: "1" })).some((p) => p.sample)).toBe(false);
    expect(await projectsEnabled(UNLISTED)).toBe(true);
  });

  test("nothing links to them: no menu, no sitemap, no area blocks", async () => {
    const { projectsListed } = await import("@/lib/projects/data");
    expect(await projectsListed(UNLISTED)).toBe(false);
    expect(await projectsListed({ ...SHOW })).toBe(true);
  });
});

describe("home page carousel (featuredProjects)", () => {
  test("empty while the listings are unlisted, so the home page doesn't link to them", async () => {
    const { featuredProjects } = await import("@/lib/projects/data");
    expect(await featuredProjects({ VERCEL_ENV: "production", PROJECTS_UNLISTED: "1" })).toEqual([]);
  });

  test("when listed: published projects only, newest first, at most 8", async () => {
    const { featuredProjects } = await import("@/lib/projects/data");
    const list = await featuredProjects(SHOW);
    expect(list.length).toBeGreaterThan(0);
    expect(list.length).toBeLessThanOrEqual(8);
    const dates = list.map((p) => p.updated);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  test("never drafts, and never pre-launch projects still awaiting registration", async () => {
    const { featuredProjects } = await import("@/lib/projects/data");
    const preview = { VERCEL_ENV: "preview", SHOW_SAMPLE_PROJECTS: "1" };
    const list = await featuredProjects(preview);
    expect(list.some((p) => p.draft)).toBe(false);
    expect(list.map((p) => p.slug)).not.toContain("vtp-vibrance");
  });
});
