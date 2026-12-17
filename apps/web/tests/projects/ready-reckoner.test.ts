import { describe, expect, test } from "vitest";
import { readyReckonerFor, rrPerSqftCarpet, LOCALITY_RR } from "@/lib/projects/ready-reckoner";

describe("ready reckoner (government ASR) rate", () => {
  test("a per sq m built-up rate becomes a per sq ft carpet rate (built-up taken as 1.2 × carpet)", () => {
    // 60,000 per sq m × 1.2 ÷ 10.7639 sq ft per sq m
    expect(rrPerSqftCarpet(60_000)).toBe(6689);
  });

  test("an exact rate entered for the project wins over the locality range", () => {
    const rr = readyReckonerFor({
      area: "baner",
      rateMin: 14_000,
      readyReckoner: { ratePerSqm: 60_000, zone: "Baner 11/2", year: "2026-27", checkedOn: "2026-12-15", source: "IGR Maharashtra e-ASR" },
    });
    expect(rr).toMatchObject({ kind: "exact", perSqft: 6689, zone: "Baner 11/2", year: "2026-27" });
    // Asking ₹14,000 against ₹6,689 is 2.1 times the government rate.
    expect(rr?.kind === "exact" && rr.times).toBe(2.1);
  });

  test("without an exact rate the locality range is used, labelled as a range", () => {
    const rr = readyReckonerFor({ area: "baner", rateMin: 14_000 });
    expect(rr).toMatchObject({ kind: "range", minPerSqft: rrPerSqftCarpet(LOCALITY_RR.baner!.minPerSqm), maxPerSqft: rrPerSqftCarpet(LOCALITY_RR.baner!.maxPerSqm) });
  });

  test("no exact rate and no verified locality range shows nothing", () => {
    expect(readyReckonerFor({ area: "sus", rateMin: 10_000 })).toBeNull();
  });
});
