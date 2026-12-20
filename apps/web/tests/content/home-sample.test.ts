import { describe, expect, it } from "vitest";
import { SAMPLE_SHORTLIST, additionalCosts, estimatedTotal, sampleComparison } from "@/lib/home-sample";

describe("home page sample shortlist", () => {
  it("derives the totals shown in the example from one data object", () => {
    const [a, b] = SAMPLE_SHORTLIST.homes;
    expect(additionalCosts(a)).toBe(9);
    expect(additionalCosts(b)).toBe(6);
    expect(estimatedTotal(a)).toBe(96);
    expect(estimatedTotal(b)).toBe(95);
  });

  it("explains that the higher quote is the lower total, with 45 sq ft less space", () => {
    const c = sampleComparison();
    expect(c.cheaper.name).toBe("Home B");
    expect(c.saving).toBe(1);
    expect(c.spaceGap).toBe(45);
    expect(c.quoteGap).toBe(-2);
  });
});
