import { describe, expect, test } from "vitest";
import { allInCost, carpetRate, density, gstRatePct, monthsSlipped, pctBooked } from "@/lib/projects/calc";

describe("project calculations", () => {
  test("carpet rate is price per sq ft of RERA carpet area, rounded", () => {
    expect(carpetRate(1_00_00_000, 820)).toBe(12195);
    expect(carpetRate(0, 820)).toBeNull();
    expect(carpetRate(1_00_00_000, 0)).toBeNull();
  });

  test("months slipped counts whole months from original to current completion", () => {
    expect(monthsSlipped("2026-12", "2027-08")).toBe(8);
    expect(monthsSlipped("2026-12", "2026-12")).toBe(0);
    expect(monthsSlipped("2027-06", "2027-03")).toBe(0); // earlier than promised is not a slip
  });

  test("% booked and density round sensibly and refuse bad inputs", () => {
    expect(pctBooked(312, 480)).toBe(65);
    expect(pctBooked(1, 0)).toBeNull();
    expect(density(480, 4.2)).toBe(114);
    expect(density(480, 0)).toBeNull();
  });

  test("GST: 5% under construction, 1% for affordable homes, 0% when ready", () => {
    expect(gstRatePct({ status: "under-construction", price: 95_00_000, carpetSqft: 800 })).toBe(5);
    expect(gstRatePct({ status: "new-launch", price: 44_00_000, carpetSqft: 650 })).toBe(1);
    // Pune is outside the six metros named in the affordable-housing rule, so the limit is 90 m² (968 sq ft).
    expect(gstRatePct({ status: "under-construction", price: 45_00_000, carpetSqft: 968 })).toBe(1);
    expect(gstRatePct({ status: "under-construction", price: 45_00_001, carpetSqft: 600 })).toBe(5);
    expect(gstRatePct({ status: "ready", price: 95_00_000, carpetSqft: 800 })).toBe(0);
  });

  test("all-in cost itemises agreement value, GST, stamp duty, registration and deposit, and adds up", () => {
    const c = allInCost({
      price: 1_10_00_000,
      carpetSqft: 820,
      parking: 4_00_000,
      otherCharges: 1_50_000,
      maintenanceDeposit: 1_20_000,
      status: "under-construction",
      civicBody: "PMC",
      buyer: "man-or-joint",
    });
    const by = Object.fromEntries(c.items.map((i) => [i.key, i.amount]));
    expect(by.agreement).toBe(1_15_50_000);
    expect(by.gst).toBe(5_77_500);
    expect(by.stampDuty).toBe(8_08_500); // 7% of agreement value
    expect(by.registration).toBe(30_000); // 1%, capped
    expect(by.deposit).toBe(1_20_000);
    expect(c.total).toBe(1_15_50_000 + 5_77_500 + 8_08_500 + 30_000 + 1_20_000);
    expect(c.stampDutyIsEstimate).toBe(false);
  });

  test("woman buying alone pays 6%; outside PMC/PCMC the stamp duty is flagged as an estimate", () => {
    const base = { price: 80_00_000, carpetSqft: 700, status: "ready" as const, buyer: "woman-sole" as const };
    const pmc = allInCost({ ...base, civicBody: "PCMC" });
    expect(pmc.items.find((i) => i.key === "stampDuty")!.amount).toBe(4_80_000);
    expect(pmc.items.find((i) => i.key === "gst")).toBeUndefined();
    expect(allInCost({ ...base, civicBody: "PMRDA" }).stampDutyIsEstimate).toBe(true);
  });
});
