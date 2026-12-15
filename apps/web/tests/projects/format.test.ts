import { describe, expect, test } from "vitest";
import { dayLabel, monthLabel, slipLabel } from "@/lib/projects/format";
import { projectTitle } from "@/lib/projects/format";

describe("project formatting", () => {
  test("dayLabel handles plain dates and the content system's full timestamps", () => {
    expect(dayLabel("2026-11-20")).toBe("20 Nov 2026");
    expect(dayLabel("2026-11-20T00:00:00.000Z")).toBe("20 Nov 2026");
  });
  test("monthLabel and slipLabel read naturally", () => {
    expect(monthLabel("2027-08")).toBe("Aug 2027");
    expect(slipLabel({ slip: 0 })).toBe("On its MahaRERA date");
    expect(slipLabel({ slip: 1 })).toBe("MahaRERA date moved 1 month");
    expect(slipLabel({ slip: 8 })).toBe("MahaRERA date moved 8 months");
  });
});

describe("projectTitle", () => {
  test("uses the full title when it fits in 60 characters, then shorter ones", () => {
    expect(projectTitle("Skyline", "Baner")).toBe("Skyline, Baner: Prices, MahaRERA Record and Our Take");
    expect(projectTitle("Riverstone Heights", "Baner")).toBe("Riverstone Heights, Baner: Prices and MahaRERA Record");
    expect(projectTitle("The Very Long Named Residences Phase Two", "Pimple Saudagar")).toBe(
      "The Very Long Named Residences Phase Two, Pimple Saudagar",
    );
    for (const t of [projectTitle("Cedarleaf Residences", "Wakad"), projectTitle("Example Greens", "Bavdhan")]) {
      expect(t.length).toBeLessThanOrEqual(60);
    }
  });
});

describe("pre-launch without a MahaRERA number", () => {
  test("is flagged, and the card says so", async () => {
    const { awaitingRegistration, slipLabel } = await import("@/lib/projects/format");
    const pre = { status: "pre-launch" as const, slip: null, rera: { numbers: [] }, towers: [] };
    expect(awaitingRegistration(pre)).toBe(true);
    expect(slipLabel(pre)).toBe("MahaRERA registration not yet received");
    expect(awaitingRegistration({ ...pre, towers: [{ name: "A", status: "pre-launch" as const, reraNumber: "P52100000001" }] })).toBe(false);
    expect(awaitingRegistration({ ...pre, status: "new-launch" as const })).toBe(false);
  });
});
