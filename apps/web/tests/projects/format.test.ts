import { describe, expect, test } from "vitest";
import { dayLabel, monthLabel, slipLabel } from "@/lib/projects/format";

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
