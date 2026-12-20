import { expect, test, type Page } from "@playwright/test";

// Full-width layout addendum (V3): edge-to-edge backgrounds, one centred grid of
// min(1440 px, width − 2 gutters), a hero whose art reaches the right edge, and narrower
// measures for reading, tools and the contact form.

const innerBox = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const left = r.left + parseFloat(s.paddingLeft);
    const right = r.right - parseFloat(s.paddingRight);
    return { left, right, width: right - left };
  });

const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

for (const [width, margin, inner] of [
  [390, 16, 358],
  [480, 24, 432],
  [768, 32, 704],
  [1024, 40, 944],
  [1440, 56, 1328],
  [1920, 240, 1440],
  [2560, 560, 1440],
] as const) {
  test(`shared grid at ${width} px: ${margin} px margins, ${inner} px content`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/services");
    for (const sel of ["header .nh-toolbar", "main .nh-wrap", "footer .nh-wrap"]) {
      const box = await innerBox(page, sel);
      expect(Math.round(box.left), sel).toBe(margin);
      expect(Math.round(box.width), sel).toBe(inner);
    }
    // Backgrounds run edge to edge.
    const footer = (await page.locator("footer[data-site-footer]").boundingBox())!;
    expect(Math.round(footer.x)).toBe(0);
    expect(Math.round(footer.width)).toBe(width);
    expect(await noSideScroll(page)).toBe(true);
  });
}

test.describe("hero on a laptop and wide desktop", () => {
  for (const width of [1024, 1440, 1920]) {
    test(`art reaches the right edge and fills the band at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      // Measure once the header has settled (it may add a row for long link sets after hydration).
      await page.waitForSelector(".nh-toolbar[data-enhanced]");
      const band = (await page.locator("[data-hero]").boundingBox())!;
      const img = (await page.locator("[data-hero] img").first().boundingBox())!;
      const h1 = (await page.locator("[data-hero] h1").boundingBox())!;
      const grid = await innerBox(page, "main .nh-wrap");
      expect(Math.round(band.width)).toBe(width);
      expect(Math.abs(img.x + img.width - width)).toBeLessThanOrEqual(1);
      // Band and art read in one pass, retried until the header has finished laying out.
      await expect
        .poll(() =>
          page.evaluate(() => {
            const s = document.querySelector("[data-hero]")!.getBoundingClientRect();
            const i = document.querySelector("[data-hero] img")!.getBoundingClientRect();
            return Math.max(Math.abs(i.top - s.top), Math.abs(i.bottom - s.bottom));
          }),
        )
        .toBeLessThanOrEqual(1);
      // Copy lines up with every other heading.
      expect(Math.abs(h1.x - grid.left)).toBeLessThanOrEqual(1);
      // Art takes about 53% of the grid after a 32 px gap (plus the right margin).
      const copyRight = (await page.locator("[data-hero] .nh-hero-copy").boundingBox())!;
      expect(Math.round(img.x - (copyRight.x + copyRight.width))).toBe(32);
      // Art column is about 53% of the grid after the gap (plus the right margin it bleeds into).
      const artInGrid = grid.right - img.x;
      expect(artInGrid / (grid.width - 32)).toBeGreaterThan(0.5);
      expect(artInGrid / (grid.width - 32)).toBeLessThan(0.56);
      await expect(page.locator("[data-hero] img").first()).toHaveCSS("border-radius", "0px");
    });
  }
});

test("hero stacks below 1024 px: art 600 px centred on tablets, edge to edge on phones", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/");
  await page.waitForSelector(".nh-toolbar[data-enhanced]");
  // Art and copy read in one pass so a late header change cannot split the measurement.
  const { tab, copyBottom } = await page.evaluate(() => {
    const i = document.querySelector("[data-hero] img")!.getBoundingClientRect();
    const c = document.querySelector("[data-hero] .nh-hero-copy")!.getBoundingClientRect();
    return { tab: { x: i.x, y: i.y, width: i.width }, copyBottom: c.bottom };
  });
  expect(Math.round(tab.width)).toBe(600);
  expect(Math.round(tab.x)).toBe(110);
  expect(tab.y).toBeGreaterThan(copyBottom - 1);
  await page.setViewportSize({ width: 390, height: 844 });
  const ph = (await page.locator("[data-hero] img").first().boundingBox())!;
  expect(Math.round(ph.x)).toBe(0);
  expect(Math.round(ph.width)).toBe(390);
  expect(Math.round(ph.height)).toBe(260);
});

test("reading, tool and contact measures stay narrower than the grid", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/blog/baner-vs-wakad");
  // Running text keeps the 752 px measure; tables use the whole column up to the contents rail,
  // and the rail sits on the right edge of the grid.
  expect((await page.locator(".prose-nh > p").first().boundingBox())!.width).toBeLessThanOrEqual(752);
  const rail = (await page.getByRole("complementary", { name: "Article contents" }).boundingBox())!;
  expect(rail.width).toBeGreaterThanOrEqual(248);
  expect(rail.width).toBeLessThanOrEqual(280);
  expect(Math.round(rail.x + rail.width)).toBe(1440 - 56);
  const table = (await page.locator(".prose-nh .nh-table-block").first().boundingBox())!;
  const col = (await page.locator("main article").first().boundingBox())!;
  expect(Math.round(table.width)).toBe(Math.round(col.width));
  expect(Math.round(table.x + table.width)).toBe(Math.round(rail.x - 32));

  await page.goto("/calculators/emi-calculator");
  const tool = (await page.locator("#calc-lead-section").boundingBox())!;
  expect(Math.round(tool.width)).toBe(1200);
  expect(Math.round(tool.x)).toBe(120);

  await page.goto("/contact");
  const form = (await page.locator("main .max-w-\\(--nh-contact\\)").boundingBox())!;
  expect(Math.round(form.width)).toBe(1040);
  expect(Math.round(form.x)).toBe(200);

  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto("/blog/baner-vs-wakad");
  expect((await page.locator(".prose-nh > p").first().boundingBox())!.width).toBeLessThanOrEqual(720);
});

test("service columns: two from 768 px, four from 1280 px", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/services");
  const rows1024 = await page.evaluate(() => {
    const hs = [...document.querySelectorAll("main h2, main h3")].filter((h) => /^(New Project Advisory|Ready-to-Move Properties|Resale & Secondary Market|Commercial & Office Spaces)$/.test((h.textContent ?? "").replace(/\s+/g, " ").trim()));
    return new Set(hs.slice(0, 4).map((h) => Math.round(h.getBoundingClientRect().top))).size;
  });
  expect(rows1024).toBe(2);
  await page.setViewportSize({ width: 1280, height: 900 });
  const rows1280 = await page.evaluate(() => {
    const hs = [...document.querySelectorAll("main h2, main h3")].filter((h) => /^(New Project Advisory|Ready-to-Move Properties|Resale & Secondary Market|Commercial & Office Spaces)$/.test((h.textContent ?? "").replace(/\s+/g, " ").trim()));
    return new Set(hs.slice(0, 4).map((h) => Math.round(h.getBoundingClientRect().top))).size;
  });
  expect(rows1280).toBe(1);
});
