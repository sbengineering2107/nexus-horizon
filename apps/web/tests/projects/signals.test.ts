import { beforeAll, describe, expect, test } from "vitest";
import { seedSamples } from "@nh/db/import";
import { getDeveloper, getVisibleProjects, type ProjectView } from "@/lib/projects/data";
import { budgetFit, checklistSteps, commuteFeel, estimateEmi, projectSignals, takeaways } from "@/lib/projects/signals";
import type { DeveloperRecord } from "@/lib/projects/types";

const ENV = { DATABASE_URL: "pglite:memory", SHOW_SAMPLE_PROJECTS: "1" };
let all: ProjectView[];
let cedar: ProjectView;
let river: ProjectView;
let sampleRealty: DeveloperRecord;
let exampleDevs: DeveloperRecord;

beforeAll(async () => {
  await seedSamples(ENV.DATABASE_URL);
  all = await getVisibleProjects(ENV);
  cedar = all.find((p) => p.slug === "cedarleaf-residences")!;
  river = all.find((p) => p.slug === "riverstone-heights")!;
  sampleRealty = (await getDeveloper("sample-realty", ENV))!;
  exampleDevs = (await getDeveloper("example-developers", ENV))!;
}, 60_000);

const byKey = (s: ReturnType<typeof projectSignals>) => Object.fromEntries(s.map((x) => [x.key, x]));

describe("projectSignals", () => {
  test("a delayed project with complaints and a late developer gets amber signals, each pointing to its section", () => {
    const s = byKey(projectSignals(cedar, all, sampleRealty));
    expect(s.possession).toMatchObject({ tone: "watch", title: "Moved 8 months", section: "maharera" });
    expect(s.developer).toMatchObject({ tone: "watch", title: "2 of 2 past projects late", section: "developer" });
    expect(s.complaints).toMatchObject({ tone: "watch", title: "3 complaints on MahaRERA" });
    expect(s.demand).toMatchObject({ tone: "good", title: "80% of flats booked" });
    expect(s.space).toMatchObject({ tone: "neutral", title: "156 flats per acre, moderate", section: "facts" });
    for (const x of Object.values(s)) expect(x.why.length).toBeGreaterThan(20);
  });

  test("an on-time project from a developer with a clean record gets green signals", () => {
    const s = byKey(projectSignals(river, all, exampleDevs));
    expect(s.possession).toMatchObject({ tone: "good", title: "On its MahaRERA date" });
    expect(s.developer).toMatchObject({ tone: "good", title: "3 of 3 past projects on time" });
  });

  test("price is compared only with other projects we list in the same area", () => {
    expect(byKey(projectSignals(cedar, all, sampleRealty)).price).toBeUndefined();
    const twin = { ...cedar, slug: "twin", name: "Twin Towers", rateMin: 12_000, rateMax: 12_500 };
    const s = byKey(projectSignals(cedar, [...all, twin], sampleRealty));
    expect(s.price).toMatchObject({ tone: "good", title: "Lowest ₹/sq ft of 2 we list in Wakad", section: "prices" });
    expect(byKey(projectSignals(twin, [...all, twin], sampleRealty)).price).toMatchObject({ tone: "neutral", title: "Highest ₹/sq ft of 2 we list in Wakad" });
  });

  test("a developer with no past record is neutral, not green", () => {
    const fresh = { ...sampleRealty, deliveries: [] };
    expect(byKey(projectSignals(cedar, all, fresh)).developer).toMatchObject({ tone: "neutral", title: "No past Pune record with us yet" });
  });
});

test("checklistSteps lists only the sections the page has", () => {
  expect(checklistSteps(cedar, true).map((s) => s.id)).toEqual(["maharera", "prices", "true-cost", "location", "facts", "developer"]);
  expect(checklistSteps({ ...cedar, commute: undefined }, false).map((s) => s.id)).toEqual(["maharera", "prices", "true-cost", "facts"]);
  expect(checklistSteps({ ...cedar, building: undefined, amenities: [], banks: [] }, true).map((s) => s.id)).not.toContain("facts");
});

describe("takeaways", () => {
  test("say what each section means for the buyer, in plain words", () => {
    const t = takeaways(cedar, sampleRealty);
    expect(t.maharera).toBe("Plan for Aug 2027, the current MahaRERA date, not the developer's Mar 2027.");
    expect(t.prices).toBe("2 BHK at ₹74 L is the entry point; 3 BHK is ₹28 L more.");
    expect(t["true-cost"]).toBe("Budget about 14% above the agreement value for GST, stamp duty, registration and deposit.");
    expect(t.location).toBe("Shortest drive: Hinjewadi Phase 1 in 18 min. Longest: Hinjewadi Phase 3 in 31 min.");
    expect(t.developer).toBe("Both past projects were late, by up to 18 months. Keep a buffer in your plans.");
    expect(takeaways(river, exampleDevs).maharera).toBe("On track so far: the MahaRERA date has not moved.");
  });
});

test("budgetFit compares the true cost with the buyer's budget", () => {
  expect(budgetFit(87_44_000, 95_00_000)).toEqual({ fits: true, diff: 7_56_000 });
  expect(budgetFit(87_44_000, 80_00_000)).toEqual({ fits: false, diff: 7_44_000 });
});

test("estimateEmi assumes an 80% loan at 8.5% for 20 years", () => {
  expect(estimateEmi(77_00_000)).toBe(53_458);
});

test("commuteFeel describes a daily drive", () => {
  expect(commuteFeel(18)).toBe("a short daily commute");
  expect(commuteFeel(31)).toBe("a manageable daily commute");
  expect(commuteFeel(55)).toBe("a long daily commute");
});

test("a pre-launch project without a MahaRERA check gets a grey possession signal and a possession takeaway", () => {
  const pre = { ...cedar, status: "pre-launch" as const, slip: null, possession: "2027-12", possessionLatest: "2030-05", rera: { numbers: [] } };
  expect(byKey(projectSignals(pre, all, sampleRealty)).possession).toMatchObject({ tone: "neutral", title: "Pre-launch: MahaRERA details awaited" });
  expect(takeaways(pre, sampleRealty).maharera).toBe(
    "Possession is expected between Dec 2027 and May 2030, depending on the tower. Ask us to confirm on MahaRERA before you pay a token.",
  );
});

test("fictional samples are never used to rank a real project's price", () => {
  const real = { ...cedar, slug: "real-one", sample: false };
  expect(byKey(projectSignals(real, [...all, real], sampleRealty)).price).toBeUndefined();
});
