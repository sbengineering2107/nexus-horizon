import { expect, test } from "@playwright/test";

// The December 2026 redesign drops the scroll-linked parallax and header shadow (guide section 02:
// no extra effects); these checks make sure none come back.
test("no scroll-linked effects on the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-fx="hero-parallax"], [data-fx="card-parallax"], [data-fx="header-shadow"]')).toHaveCount(0);
  const animated = await page.locator("main *").evaluateAll((els) => els.filter((el) => getComputedStyle(el).animationName !== "none").length);
  expect(animated).toBe(0);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("colour transitions are switched off", async ({ page }) => {
    await page.goto("/");
    const d = await page.locator("header a").last().evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(parseFloat(d)).toBeLessThan(0.02);
  });
});

test.describe("hero height on a laptop screen", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test("hero leaves room to see the next section", async ({ page }) => {
    await page.goto("/");
    const h = await page.locator("main > section").first().evaluate((el) => el.getBoundingClientRect().height);
    expect(h).toBeLessThanOrEqual(900 * 0.8);
  });
});

test("hero has no skyline animation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-fx="skyline"]')).toHaveCount(0);
});

test("process steps have no dots or progress line", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-fx="step-dot"], [data-fx="progress-line"]')).toHaveCount(0);
});

test("why-us image has no reveal animation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-fx="curtain"]')).toHaveCount(0);
});
