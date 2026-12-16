import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { migrateDb } from "@nh/db/migrate";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const SECRET = "crm-test-secret-0123456789";
const file = JSON.parse(readFileSync(join(__dirname, "../../../../packages/db/data/catalog.json"), "utf8"));

beforeAll(async () => {
  vi.stubEnv("DATABASE_URL", "pglite:memory");
  vi.stubEnv("CRM_API_SECRET", SECRET);
  await migrateDb("pglite:memory");
}, 60_000);
afterAll(() => vi.unstubAllEnvs());

const call = async (handler: (r: Request, ctx: never) => Promise<Response>, init: { method?: string; body?: unknown; role?: string; auth?: string; params?: object } = {}) => {
  const req = new Request("https://example.com/api/crm/x", {
    method: init.method ?? "GET",
    headers: {
      authorization: init.auth ?? `Bearer ${SECRET}`,
      "x-crm-user": "suyash@example.com",
      "x-crm-role": init.role ?? "admin",
      "content-type": "application/json",
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const res = await handler(req, { params: Promise.resolve(init.params ?? {}) } as never);
  return { status: res.status, json: res.status === 204 ? null : await res.json() };
};

describe("CRM connection", () => {
  test("refuses requests without the shared secret", async () => {
    const { GET } = await import("@/app/api/crm/projects/route");
    expect((await call(GET, { auth: "Bearer wrong" })).status).toBe(401);
  });

  test("an admin loads the prepared projects; they arrive as drafts with what blocks publishing", async () => {
    const { POST } = await import("@/app/api/crm/load-prepared/route");
    expect((await call(POST, { method: "POST" })).status).toBe(200);
    const { GET } = await import("@/app/api/crm/projects/route");
    const { json } = await call(GET);
    const k = json.projects.find((p: { slug: string }) => p.slug === "kumar-parth-towers");
    expect(k).toMatchObject({ published: false, reviewStatus: "draft", check: { canPublish: false } });
    expect(k.check.blocking).toContain("MahaRERA check (completion dates, bookings, complaints)");
  });

  test("saving invalid data returns the field errors and changes nothing", async () => {
    const { PUT } = await import("@/app/api/crm/projects/[slug]/route");
    const project = structuredClone(file.projects.find((p: { slug: string }) => p.slug === "dream-velmore"));
    project.prices.rows[0].carpetSqft = 50;
    const r = await call(PUT, { method: "PUT", body: project, params: { slug: "dream-velmore" } });
    expect(r.status).toBe(422);
    expect(Object.keys(r.json.errors)).toContain("prices.rows.0.carpetSqft");
  });

  test("an advisor saves the MahaRERA check and marks it ready; only an admin can publish", async () => {
    const { GET, PUT } = await import("@/app/api/crm/projects/[slug]/route");
    const { json: current } = await call(GET, { params: { slug: "dream-velmore" } });
    const withCheck = { ...current.project, rera: { ...current.project.rera, originalCompletion: "2030-12", currentCompletion: "2030-12", checkedOn: "2026-12-16" } };
    const partial = await call(PUT, { method: "PUT", body: withCheck, role: "advisor", params: { slug: "dream-velmore" } });
    expect(partial.status).toBe(200);
    // The MahaRERA check alone isn't enough: everything the page shows must be filled in.
    expect(partial.json.check.canPublish).toBe(false);
    expect(partial.json.check.blocking).toContain("Commute times");

    const project = {
      ...withCheck,
      background: withCheck.background ?? "A riverside township phase by a long-standing Pune developer, with towers around a central garden.",
      take: withCheck.take ?? {
        strengths: ["Large open spaces for the price band"],
        watch: ["Possession date depends on the later towers"],
        bestFor: "Families moving up from a 2 BHK",
        notFor: "Buyers who need possession this year",
        delayRisk: "medium",
        delayRiskNote: "Phase 1 was delivered about six months late.",
        by: "Nexus Horizon Advisors",
        reviewedOn: "2026-12-16",
      },
      building: withCheck.building ?? { towers: 4 },
      commute: withCheck.commute ?? { recordedOn: "2026-12-16", items: [{ to: "Hinjewadi Phase 1", minutes: 20, mode: "car" }] },
      images: withCheck.images?.length ? withCheck.images : [{ url: "/project-samples/cover.jpg", alt: "Tower view from the garden", width: 1600, height: 1000 }],
      amenities: withCheck.amenities?.length ? withCheck.amenities : [{ group: "Clubhouse", items: ["Gym", "Pool"] }],
      readyReckoner: withCheck.readyReckoner ?? { ratePerSqm: 60_000, zone: "Balewadi 3/2", year: "2026-27", checkedOn: "2026-12-16", source: "IGR Maharashtra e-ASR" },
    };
    const saved = await call(PUT, { method: "PUT", body: project, role: "advisor", params: { slug: "dream-velmore" } });
    expect(saved.status).toBe(200);
    expect(saved.json.check.blocking).toEqual([]);
    expect(saved.json.check.canPublish).toBe(true);

    const review = await import("@/app/api/crm/projects/[slug]/review/route");
    expect((await call(review.POST, { method: "POST", body: { ready: true }, role: "advisor", params: { slug: "dream-velmore" } })).json.reviewStatus).toBe("ready");

    const publish = await import("@/app/api/crm/projects/[slug]/publish/route");
    expect((await call(publish.POST, { method: "POST", body: { live: true }, role: "advisor", params: { slug: "dream-velmore" } })).status).toBe(403);
    const ok = await call(publish.POST, { method: "POST", body: { live: true }, role: "admin", params: { slug: "dream-velmore" } });
    expect(ok.json).toMatchObject({ published: true });
  });

  test("publishing is refused while something required is missing", async () => {
    const publish = await import("@/app/api/crm/projects/[slug]/publish/route");
    const r = await call(publish.POST, { method: "POST", body: { live: true }, params: { slug: "kumar-parth-towers" } });
    expect(r.status).toBe(409);
    expect(r.json.check.blocking.length).toBeGreaterThan(0);
  });

  test("a new project with an unknown developer is refused", async () => {
    const { PUT } = await import("@/app/api/crm/projects/[slug]/route");
    const project = { ...structuredClone(file.projects[0]), slug: "brand-new", developer: "nobody" };
    const r = await call(PUT, { method: "PUT", body: project, params: { slug: "brand-new" } });
    expect(r.status).toBe(422);
    expect(r.json.errors.developer).toMatch(/developer/i);
  });

  test("options list areas and developers for the CRM's forms", async () => {
    const { GET } = await import("@/app/api/crm/options/route");
    const { json } = await call(GET);
    expect(json.areas.find((a: { value: string }) => a.value === "baner")).toEqual({ value: "baner", label: "Baner" });
    expect(json.developers.map((d: { value: string }) => d.value)).toContain("kumar-world");
  });
});
