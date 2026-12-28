import { describe, expect, test } from "vitest";
import { getAreas } from "@/lib/content/areas";
import { STARTER_AREAS, nearbyAreas, searchAreas, splitAreas } from "@/lib/leads/areas";
import { leadSchema } from "@/lib/leads/schema";

const guides = getAreas();
const areas = guides.map((a) => ({ name: a.name, nearby: a.nearby.map((s) => guides.find((g) => g.slug === s)!.name) }));
const base = { name: "Asha Kulkarni", phone: "9876543210", formType: "consultation", sourcePage: "/contact", consent: "on" };

describe("preferred areas", () => {
  test("starter areas all have a guide", () => {
    for (const n of STARTER_AREAS) expect(areas.map((a) => a.name)).toContain(n);
  });

  test("no area name contains the comma used to join them", () => {
    for (const a of areas) expect(a.name).not.toContain(",");
  });

  test("neighbours take turns between picks and leave out what is picked", () => {
    expect(nearbyAreas([], areas)).toEqual([]);
    expect(nearbyAreas(["Baner"], areas)).toEqual(["Balewadi", "Aundh", "Pashan"]);
    expect(nearbyAreas(["Baner", "Wakad"], areas)).toEqual(["Balewadi", "Hinjewadi", "Aundh"]);
    // Areas that already have a button on screen are not offered twice.
    expect(nearbyAreas(["Baner", "Wakad"], areas, STARTER_AREAS)).toEqual(["Aundh", "Pimple Saudagar", "Pashan"]);
  });

  test("search ignores case and hyphens and puts names starting with the text first", () => {
    expect(searchAreas("PIMPLE-s", areas)).toEqual(["Pimple Saudagar"]);
    expect(searchAreas("wa", areas)[0]).toMatch(/^Wa/);
    expect(searchAreas("  ", areas)).toEqual([]);
  });

  test("the server accepts up to five areas, whichever they are", () => {
    const longest = areas.map((a) => a.name).sort((a, b) => b.length - a.length).slice(0, 5).join(", ");
    expect(leadSchema.parse({ ...base, area: longest }).area).toBe(longest);
    expect(leadSchema.parse({ ...base, area: "" }).area).toBeUndefined();
    expect(leadSchema.safeParse({ ...base, area: "A, B, C, D, E, F" }).success).toBe(false);
    expect(splitAreas("Baner, Wakad, Baner")).toEqual(["Baner", "Wakad"]);
  });
});
