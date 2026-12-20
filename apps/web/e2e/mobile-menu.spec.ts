import { expect, test } from "@playwright/test";

// Phone navigation (redesign guide v2, section 04).
test.use({ viewport: { width: 390, height: 844 } });

test("header fits a phone screen without sideways scrolling", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("phone menu lists every destination in normal flow and closes after navigating", async ({ page }) => {
  await page.goto("/");
  const toggle = page.locator("header button[aria-controls]");
  await expect(toggle).toHaveText("Menu");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toHaveText("Close");
  for (const name of ["Services", "Commercial", "Pune areas", "Calculators", "Buyer guides", "About us", "How we work", "FAQs", "Contact"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  // The open menu pushes the page down rather than covering it.
  const navBox = (await nav.boundingBox())!;
  const heroBox = (await page.locator("[data-hero]").boundingBox())!;
  expect(heroBox.y).toBeGreaterThanOrEqual(navBox.y + navBox.height - 1);
  await nav.getByRole("link", { name: "Buyer guides" }).click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(nav).toBeHidden();
});

test("Escape closes the menu and returns focus to the button", async ({ page }) => {
  await page.goto("/");
  const toggle = page.locator("header button[aria-controls]");
  await toggle.click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
});

test("a press outside closes the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("main h1").click();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
});

test("without JavaScript every destination is visible", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const name of ["Services", "Commercial", "Pune areas", "Calculators", "Buyer guides", "About us", "How we work", "FAQs", "Contact"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await ctx.close();
});
