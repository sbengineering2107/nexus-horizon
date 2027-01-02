import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { importCatalog, SAMPLES_FILE, seedSamples } from "@nh/db/import";
import { afterEach, describe, expect, test, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { siteConfig } from "@/site.config";

afterEach(() => vi.unstubAllEnvs());

const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Google-Extended"];

type Rule = { userAgent?: string | string[]; allow?: string | string[]; disallow?: string | string[] };
const asArray = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const rulesFor = (agent: string) =>
  (robots().rules as Rule[]).filter((r) => asArray(r.userAgent).includes(agent));

describe("robots", () => {
  test.each(AI_BOTS)("production allows %s on the whole site except private paths", (bot) => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_INDEXING", "on");
    const [rule] = rulesFor(bot);
    expect(asArray(rule?.allow)).toContain("/");
    expect(asArray(rule?.disallow)).toEqual(expect.arrayContaining(["/admin", "/api", "/thank-you"]));
  });

  test("production disallows private paths for all agents and points to the sitemap", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_INDEXING", "on");
    const [rule] = rulesFor("*");
    expect(asArray(rule?.disallow)).toEqual(expect.arrayContaining(["/admin", "/api", "/thank-you"]));
    expect(robots().sitemap).toBe(`${siteConfig.url}/sitemap.xml`);
  });

  test("production without SITE_INDEXING disallows everything", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(robots().rules).toEqual([{ userAgent: "*", disallow: "/" }]);
  });

  test("preview disallows everything", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(robots().rules).toEqual([{ userAgent: "*", disallow: "/" }]);
  });
});

describe("sitemap", () => {
  const lastmod = async (path: string) =>
    (await sitemap()).find((e) => e.url === `${siteConfig.url}${path === "/" ? "" : path}`)?.lastModified;

  test("trust and legal pages carry the date they last changed, not a shared one", async () => {
    expect(await lastmod("/privacy-policy")).toBe("2026-11-22");
    expect(await lastmod("/terms")).toBe("2026-11-24");
    expect(await lastmod("/about")).toBe("2027-01-02");
    // Hubs keep their own date when a service page changes.
    expect(await lastmod("/calculators")).toBe("2026-10-31");
    expect(await lastmod("/pune")).toBe("2026-10-31");
  });

  test("projects section stays out of the sitemap while only sample projects exist", async () => {
    const dir = mkdtempSync(join(tmpdir(), "nh-sitemap-"));
    await seedSamples(`pglite:${dir}`);
    vi.stubEnv("DATABASE_URL", `pglite:${dir}`);
    vi.stubEnv("SHOW_SAMPLE_PROJECTS", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.filter((u) => u.includes("/projects") || u.includes("/developers"))).toEqual([]);
    vi.unstubAllEnvs();
  }, 60_000);

  test("published real projects and their developers are listed with their dates", async () => {
    const dir = mkdtempSync(join(tmpdir(), "nh-sitemap-"));
    const file = JSON.parse(readFileSync(SAMPLES_FILE, "utf8"));
    for (const x of [...file.developers, ...file.projects]) x.sample = false;
    await importCatalog(file, `pglite:${dir}`);
    vi.stubEnv("DATABASE_URL", `pglite:${dir}`);
    const entries = await sitemap();
    vi.unstubAllEnvs();
    const project = entries.find((e) => e.url === `${siteConfig.url}/projects/riverstone-heights`);
    expect(project?.lastModified).toBe("2026-12-12");
    expect(entries.map((e) => e.url)).toContain(`${siteConfig.url}/projects`);
    expect(entries.map((e) => e.url)).toContain(`${siteConfig.url}/developers/sample-realty`);
  }, 60_000);

  test("home page date is no older than its latest change", async () => {
    expect(String(await lastmod("/")) >= "2026-11-22").toBe(true);
  });

  test("lists home, services hub and all service pages as absolute URLs", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    for (const path of ["", "/services", "/services/new-projects", "/services/ready-to-move", "/services/resale", "/services/commercial", "/calculators", "/calculators/emi-calculator", "/calculators/stamp-duty-calculator", "/calculators/home-loan-calculator", "/calculators/loan-eligibility-calculator", "/calculators/loan-transfer-calculator", "/calculators/rental-yield-calculator", "/pune", "/pune/baner", "/pune/kharadi", "/pune/pimple-saudagar"]) {
      expect(urls).toContain(`${siteConfig.url}${path}`);
    }
    expect(urls.every((u) => u.startsWith("http"))).toBe(true);
  });
});

test("unlisted projects stay out of the sitemap", async () => {
  vi.stubEnv("PROJECTS_UNLISTED", "1");
  vi.stubEnv("VERCEL_ENV", "production");
  const urls = (await sitemap()).map((e) => e.url);
  vi.unstubAllEnvs();
  expect(urls.filter((u) => u.includes("/projects") || u.includes("/developers"))).toEqual([]);
});
