import { expect, test } from "@playwright/test";

const ld = async (page: import("@playwright/test").Page) =>
  (await page.locator('script[type="application/ld+json"]').allTextContents()).join(" ");

test("blog index lists guides by category and links to each", async ({ page }) => {
  const res = await page.goto("/blog");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Pune property guides");
  for (const name of ["Buying guides", "Costs and home loans", "Area comparisons", "Commercial and investment"]) {
    await expect(page.getByRole("link", { name, exact: true }).first()).toBeVisible();
  }
  expect(await page.locator('main a[href^="/blog/"]:not([href^="/blog/category"])').count()).toBeGreaterThanOrEqual(8);
});

test("a guide has its answer first, FAQs, sources and article structured data", async ({ page }) => {
  await page.goto("/blog");
  const href = await page.locator('main article a[href^="/blog/"]').first().getAttribute("href");
  await page.goto(href!);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByTestId("post-summary")).not.toBeEmpty();
  await expect(page.getByText("By Nexus Horizon team")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  const sources = page.getByTestId("post-sources");
  await expect(sources.locator("a").first()).toBeHidden();
  await sources.locator("summary").click();
  await expect(sources.locator("a").first()).toBeVisible();
  for (const href of await sources.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""))) {
    expect(href).toMatch(/^https:\/\/[^/]*(\.gov\.in|\.nic\.in|\.bank\.in|rbi\.org\.in|punemetrorail\.org|mahametro\.org)\//);
  }
  const data = await ld(page);
  expect(data).toContain('"BlogPosting"');
  expect(data).toContain('"FAQPage"');
  expect(data).toContain('"BreadcrumbList"');
  expect(data).toContain('"datePublished"');
});

test("guide tables render as tables", async ({ page }) => {
  await page.goto("/blog/total-cost-of-buying-a-flat-in-pune");
  await expect(page.locator("article table").first()).toBeVisible();
});

test("category page lists only its guides", async ({ page }) => {
  const res = await page.goto("/blog/category/area-comparisons");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("Area comparisons");
  expect(await page.locator('main article a[href^="/blog/"]').count()).toBeGreaterThanOrEqual(2);
  expect((await page.goto("/blog/category/nope"))?.status()).toBe(404);
});

test("RSS feed lists the guides", async ({ request }) => {
  const res = await request.get("/blog/rss.xml");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("xml");
  const xml = await res.text();
  expect((xml.match(/<item>/g) ?? []).length).toBeGreaterThanOrEqual(8);
});

test("home page shows the latest guides", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#guides");
  await expect(section.getByRole("heading", { level: 2 })).toBeVisible();
  expect(await section.locator('a[href^="/blog/"]').count()).toBeGreaterThanOrEqual(3);
});

test("a service page links to related guides", async ({ page }) => {
  await page.goto("/services/resale");
  await expect(page.getByRole("navigation", { name: "Related guides" }).locator('a[href^="/blog/"]')).not.toHaveCount(0);
});

test("WhatsApp from a guide mentions the guide", async ({ page }) => {
  await page.goto("/blog/baner-vs-wakad");
  const href = await page.getByTestId("mobile-contact-bar").getByRole("link", { name: "WhatsApp" }).getAttribute("href");
  expect(decodeURIComponent(href!.split("?text=")[1]!)).toContain("guide");
});

test("each page type has its own generated share image", async ({ page, request }) => {
  for (const path of ["/blog/baner-vs-wakad", "/services/resale", "/pune/baner", "/calculators/emi-calculator", "/about"]) {
    await page.goto(path);
    const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(og, path).toContain(`${path}/opengraph-image`);
    const res = await request.get(new URL(og!).pathname + new URL(og!).search);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
  }
});

test("the cheap, fast or good guide has its video and an interactive diagram", async ({ page, request }) => {
  await page.goto("/blog/cheap-fast-or-good-flat-pune");
  const src = await page.getByTestId("guide-video").locator("source").getAttribute("src");
  expect((await request.get(src!)).headers()["content-type"]).toBe("video/mp4");
  expect(await ld(page)).toContain('"VideoObject"');
  const diagram = page.getByTestId("pick-two");
  await expect(diagram).toContainText("older resale flat");
  await diagram.getByRole("button", { name: "Cheap + good" }).click();
  await expect(diagram).toContainText("under-construction flat");
  await expect(diagram.getByRole("button", { name: "Cheap + good" })).toHaveAttribute("aria-pressed", "true");
});
