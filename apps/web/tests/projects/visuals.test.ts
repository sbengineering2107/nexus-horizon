import { describe, expect, test } from "vitest";
import { amenityIcon, barPct, costSegments, densityBand, deliveryLate, reraTimeline } from "@/lib/projects/visuals";

describe("reraTimeline", () => {
  test("places registration, original and current dates on one line, with the delay as a stretch", () => {
    const t = reraTimeline({ registeredOn: "2022-08-01", original: "2026-12", current: "2027-08", today: "2026-12-13" });
    expect(t.points.map((p) => [p.key, p.pct])).toEqual([
      ["registered", 0],
      ["original", 87],
      ["current", 100],
    ]);
    expect(t.delay).toEqual({ fromPct: 87, toPct: 100, months: 8 });
    expect(t.todayPct).toBe(87);
  });

  test("on time: no delay stretch and a single completion point", () => {
    const t = reraTimeline({ registeredOn: "2024-02-10", original: "2027-12", current: "2027-12", today: "2026-12-13" });
    expect(t.points.map((p) => p.key)).toEqual(["registered", "current"]);
    expect(t.delay).toBeNull();
    expect(t.todayPct).toBe(74);
  });

  test("without a registration date the line starts three years before the original date; today stays on the line", () => {
    const t = reraTimeline({ original: "2024-03", current: "2024-03", today: "2026-12-13" });
    expect(t.points[0]).toMatchObject({ key: "start", pct: 0 });
    expect(t.todayPct).toBe(100);
  });
});

test("barPct scales to the largest value and keeps tiny bars visible", () => {
  expect(barPct(50, 100)).toBe(50);
  expect(barPct(1, 1000)).toBe(4);
  expect(barPct(0, 0)).toBe(0);
});

test("densityBand: fewer flats per acre is more spacious; the marker is capped at the end of the scale", () => {
  expect(densityBand(95)).toEqual({ band: "spacious", label: "Spacious", pct: 48 });
  expect(densityBand(156)).toEqual({ band: "moderate", label: "Moderate", pct: 78 });
  expect(densityBand(260)).toEqual({ band: "dense", label: "Dense", pct: 100 });
});

test("costSegments gives each part of the total its share, adding up to 100", () => {
  const s = costSegments([
    { key: "price", amount: 7_400_000 },
    { key: "gst", amount: 370_000 },
    { key: "stamp", amount: 518_000 },
    { key: "reg", amount: 30_000 },
  ]);
  expect(s.map((x) => x.pct)).toEqual([89, 4.4, 6.2, 0.4]);
});

test("deliveryLate counts months from the promised date to handover", () => {
  expect(deliveryLate("2020-12", "2022-06")).toBe(18);
  expect(deliveryLate("2024-03", "2024-03")).toBe(0);
  expect(deliveryLate("2024-03", undefined)).toBeNull();
});

test("amenityIcon picks an icon by what the amenity is, with a fallback", () => {
  expect(amenityIcon("Swimming pool")).toBe("pool");
  expect(amenityIcon("Gym")).toBe("gym");
  expect(amenityIcon("Children's play area")).toBe("kids");
  expect(amenityIcon("EV charging")).toBe("ev");
  expect(amenityIcon("Something unusual")).toBe("other");
});
