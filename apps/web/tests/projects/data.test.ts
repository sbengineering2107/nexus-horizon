import { describe, expect, test } from "vitest";
import { allProjectsForChecks, getDevelopers, getProject, getVisibleProjects, projectsEnabled } from "@/lib/projects/data";
import { getArea } from "@/lib/content/areas";
import { filterProjects, sortProjects } from "@/lib/projects/filter";

const SHOW = { SHOW_SAMPLE_PROJECTS: "1" };
const PROD = { SHOW_SAMPLE_PROJECTS: "1", VERCEL_ENV: "production" };

describe("which projects are visible", () => {
  test("samples are hidden by default and in production, even when switched on", () => {
    expect(getVisibleProjects({}).filter((p) => p.sample)).toEqual([]);
    expect(getVisibleProjects(PROD).filter((p) => p.sample)).toEqual([]);
    expect(projectsEnabled(PROD)).toBe(getVisibleProjects(PROD).length > 0);
  });

  test("samples show in testing when switched on, with derived figures", () => {
    const list = getVisibleProjects(SHOW);
    expect(list.map((p) => p.slug).sort()).toEqual(["cedarleaf-residences", "example-greens", "riverstone-heights"]);
    const r = getProject("riverstone-heights", SHOW)!;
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
    expect(getProject("cedarleaf-residences", SHOW)!.slip).toBe(8);
    expect(getProject("riverstone-heights", PROD)).toBeUndefined();
  });

  test("a developer is visible only when it has a visible project", () => {
    expect(getDevelopers(SHOW).map((d) => d.slug).sort()).toEqual(["example-developers", "sample-realty"]);
    expect(getDevelopers(PROD).filter((d) => d.sample)).toEqual([]);
  });

  test("no project slug clashes with the compare page", () => {
    expect(allProjectsForChecks().map((p) => p.slug)).not.toContain("compare");
  });

  test("every project names a real area and developer, and prices make sense", () => {
    for (const p of allProjectsForChecks()) {
      expect(getArea(p.area), `${p.slug}: area ${p.area}`).not.toBeNull();
      expect(p.developerName, `${p.slug}: developer ${p.developer}`).toBeTruthy();
      expect(p.rera.currentCompletion >= p.rera.originalCompletion || p.slip === 0, p.slug).toBe(true);
      if (p.rera.unitsBooked !== undefined && p.rera.unitsTotal !== undefined) {
        expect(p.rera.unitsBooked, p.slug).toBeLessThanOrEqual(p.rera.unitsTotal);
      }
    }
  });
});

describe("filtering and sorting", () => {
  const list = getVisibleProjects(SHOW);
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
