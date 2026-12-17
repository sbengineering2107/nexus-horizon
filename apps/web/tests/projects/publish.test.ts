import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { parseCatalogFile, type ProjectInput } from "@nh/db/catalog";
import { publishCheck } from "@nh/db/import";

const file = parseCatalogFile(JSON.parse(readFileSync(join(__dirname, "../../../../packages/db/data/catalog.json"), "utf8")));
const bySlug = (s: string) => structuredClone(file.projects.find((p) => p.slug === s)!);

/** Fills every part a project page shows, so only the part a test removes is missing. */
function complete(p: ProjectInput): ProjectInput {
  p.background ??= "A riverside township phase by a long-standing Pune developer, with towers spread around a central garden.";
  p.take ??= {
    strengths: ["Large open spaces for the price band"],
    watch: ["Possession date depends on the later towers"],
    bestFor: "Families moving up from a 2 BHK",
    notFor: "Buyers who need possession this year",
    delayRisk: "medium",
    delayRiskNote: "Phase 1 was delivered about six months late.",
    by: "Nexus Horizon Advisors",
    reviewedOn: "2026-12-16",
  };
  p.building ??= { towers: 4 };
  p.commute ??= { recordedOn: "2026-12-16", items: [{ to: "Hinjewadi Phase 1", minutes: 20, mode: "car" }] };
  if (!p.images.length) p.images = [{ url: "/project-samples/cover.jpg", alt: "Tower view from the garden", width: 1600, height: 1000 }];
  if (!p.amenities.length) p.amenities = [{ group: "Clubhouse", items: ["Gym", "Pool"] }];
  p.readyReckoner ??= { ratePerSqm: 60_000, zone: "Balewadi 3/2", year: "2026-27", checkedOn: "2026-12-16", source: "IGR Maharashtra e-ASR" };
  return p;
}

describe("publishCheck", () => {
  test("a registered project needs its MahaRERA check before it can be published", () => {
    const r = publishCheck(bySlug("dream-velmore"));
    expect(r.canPublish).toBe(false);
    expect(r.blocking).toContain("MahaRERA check (completion dates, bookings, complaints)");
  });

  test("everything the page shows is needed: amenities, commute, facts and our take block publishing", () => {
    const p = bySlug("dream-velmore");
    p.rera = { ...p.rera, originalCompletion: "2030-12", currentCompletion: "2030-12", checkedOn: "2026-12-16" };
    p.images = [];
    p.amenities = [];
    delete p.commute;
    delete p.building;
    delete p.take;
    const r = publishCheck(p);
    expect(r.canPublish).toBe(false);
    expect(r.blocking).toEqual(expect.arrayContaining(["Amenities", "Commute times", "Project facts (land, towers, flats)", "Our take"]));
  });

  test("photos are optional: a complete project without photos can be published, with photos suggested", () => {
    const p = complete(bySlug("dream-velmore"));
    p.rera = { ...p.rera, originalCompletion: "2030-12", currentCompletion: "2030-12", checkedOn: "2026-12-16" };
    p.images = [];
    const r = publishCheck(p);
    expect(r.blocking).toEqual([]);
    expect(r.canPublish).toBe(true);
    expect(r.recommended).toEqual(["Photos"]);
  });

  test("the page shows the ready reckoner rate, so a missing rate blocks publishing", () => {
    const p = complete(bySlug("dream-velmore"));
    p.rera = { ...p.rera, originalCompletion: "2030-12", currentCompletion: "2030-12", checkedOn: "2026-12-16" };
    delete p.readyReckoner;
    const r = publishCheck(p);
    expect(r.canPublish).toBe(false);
    expect(r.blocking).toEqual(["Ready reckoner rate"]);
  });

  test("with everything filled in and the MahaRERA check done, it can be published", () => {
    const p = complete(bySlug("dream-velmore"));
    p.rera = { ...p.rera, originalCompletion: "2030-12", currentCompletion: "2030-12", checkedOn: "2026-12-16" };
    const r = publishCheck(p);
    expect(r.blocking).toEqual([]);
    expect(r.canPublish).toBe(true);
  });

  test("a complete pre-launch project can be published without a MahaRERA number or check", () => {
    const r = publishCheck(complete(bySlug("vtp-vibrance")));
    expect(r.blocking).toEqual([]);
    expect(r.canPublish).toBe(true);
  });

  test("a registered project without any MahaRERA number is blocked", () => {
    const p = bySlug("dream-velmore");
    p.rera = { numbers: [] };
    expect(publishCheck(p).blocking).toContain("MahaRERA registration number");
  });

  test("figures that look like typos block publishing", () => {
    const p = bySlug("vtp-vibrance");
    p.prices.rows[0]!.price = 600000;
    expect(publishCheck(p).blocking.join(" ")).toMatch(/per sq ft looks wrong/);
  });

  test("background and address are required", () => {
    const p = bySlug("vtp-vibrance");
    delete p.background;
    expect(publishCheck(p).blocking).toContain("Project background");
  });
});
