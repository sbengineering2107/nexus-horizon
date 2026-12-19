import { expect, test } from "@playwright/test";

test("the mobile contact bar steps aside at the footer, so nothing covers its end", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the bar only shows on small screens");
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const lastLine = page.locator("footer").getByText(/© \d{4} Nexus Horizon Advisors/);
  await expect(lastLine).toBeInViewport();
  const bar = page.getByTestId("mobile-contact-bar");
  await expect(bar).toHaveAttribute("inert", "");
  await expect(bar).not.toBeInViewport();
});

test("page language is en-IN", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-IN");
});

test("non-production builds load no analytics scripts", async ({ page }) => {
  await page.goto("/");
  const srcs = await page.locator("script[src]").evaluateAll((s) => s.map((x) => x.getAttribute("src") ?? ""));
  expect(srcs.some((s) => /googletagmanager|clarity\.ms|speed-insights/.test(s))).toBe(false);
});
