import { describe, expect, test } from "vitest";
import { getAreas } from "@/lib/content/areas";
import { NEWER_AREAS, WORK_AREAS, suggestAreas } from "@/lib/leads/choose";

const guide = (name: string) => getAreas().find((a) => a.name === name);

describe("Help me choose", () => {
  test("every suggested area has a guide", () => {
    for (const w of WORK_AREAS) for (const n of w.areas) expect(guide(n), n).toBeTruthy();
  });

  test("areas offered as newer are described that way in their guide", () => {
    for (const n of NEWER_AREAS) expect(guide(n)!.suits, n).toMatch(/newer/i);
  });

  test("newer areas come first when asked for, three at most", () => {
    expect(suggestAreas("hinjewadi", false)).toEqual(["Wakad", "Mahalunge", "Punawale"]);
    expect(suggestAreas("hinjewadi", true)).toEqual(["Mahalunge", "Punawale", "Sus"]);
    expect(suggestAreas("elsewhere", true)).toEqual([]);
  });
});
