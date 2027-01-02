import { describe, expect, test } from "vitest";
import { getServices } from "@/lib/content/services";
import { GENERAL_FAQS } from "@/lib/content/company";
import { llmsFull } from "@/lib/seo/llms-full";

/** Promises the firm cannot make: price parity with booking direct, and homes without risk. */
const PROMISES = /same as booking direct|nothing extra|no construction risk|at no cost to you|risk-free/i;

describe("service claims", () => {
  test("no service, FAQ or AI export makes an absolute price or risk promise", () => {
    expect(JSON.stringify(getServices())).not.toMatch(PROMISES);
    expect(JSON.stringify(GENERAL_FAQS)).not.toMatch(PROMISES);
    expect(llmsFull()).not.toMatch(PROMISES);
  });

  test("the developer's commission is disclosed for new projects, and only there", () => {
    const paidByDeveloper = getServices().filter((s) => /developer pays us/i.test(JSON.stringify([s.faqs, s.raw])));
    expect(paidByDeveloper.map((s) => s.slug)).toEqual(["new-projects"]);
  });
});
