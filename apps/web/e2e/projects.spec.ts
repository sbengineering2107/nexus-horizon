import { expect, test } from "@playwright/test";

/*
 * Runs against a build made with SHOW_SAMPLE_PROJECTS=1 (fictional sample projects).
 * Production builds never include samples; see tests/projects/data.test.ts.
 */

/** On phones the filters sit behind a "Filters" button. */
async function openFilters(page: import("@playwright/test").Page) {
  const toggle = page.getByRole("button", { name: /^Filters/ });
  if (await toggle.isVisible()) await toggle.click();
}

test("listing shows every project with checked facts, and filters narrow it", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.locator("h1")).toHaveText("New projects in Pune");
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(3);
  const cedar = cards.filter({ hasText: "Cedarleaf Residences" });
  await expect(cedar).toContainText("MahaRERA date moved 8 months");
  await expect(cedar).toContainText("₹/sq ft carpet");
  await expect(cards.filter({ hasText: "Riverstone Heights" })).toContainText("On its MahaRERA date");

  await openFilters(page);
  await page.getByLabel("Area", { exact: true }).selectOption("baner");
  await expect(cards).toHaveCount(1);
  await expect(page).toHaveURL(/area=baner/);

  await page.getByLabel("Area", { exact: true }).selectOption("");
  await page.getByLabel("Hide projects whose MahaRERA date has moved").check();
  await expect(cards.filter({ hasText: "Cedarleaf Residences" })).toHaveCount(0);
});

test("filters can be set from the address, and an empty result offers help", async ({ page }) => {
  await page.goto("/projects?area=kharadi");
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(page.getByText("No projects match these filters")).toBeVisible();
  // Both "Clear filters" buttons (filter panel and empty state) do the same thing.
  await page.getByRole("button", { name: "Clear filters" }).first().click();
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("project page shows the MahaRERA timeline, our take, prices and an itemised true cost", async ({ page }) => {
  await page.goto("/projects/cedarleaf-residences");
  await expect(page.locator("h1")).toHaveText("Cedarleaf Residences");
  const timeline = page.getByRole("region", { name: "MahaRERA record" });
  await expect(timeline).toContainText("Dec 2026");
  await expect(timeline).toContainText("Aug 2027");
  await expect(timeline).toContainText("Moved 8 months");
  await expect(timeline).toContainText("2 extensions");
  await expect(timeline.getByRole("link", { name: /verify on MahaRERA/i })).toHaveAttribute("href", /maharera/);

  const take = page.getByRole("region", { name: "Our take" });
  await expect(take).toContainText("Things to watch");
  await expect(take).toContainText("Nexus Horizon team");

  const prices = page.getByRole("region", { name: "Prices and flat types" });
  await expect(prices).toContainText("₹10,725"); // 74 L / 690 sq ft
  await expect(prices).toContainText("Price as of 20 Nov 2026");

  const cost = page.getByRole("region", { name: "True cost" });
  await expect(cost).toContainText("GST at 5%");
  await expect(cost).toContainText("Stamp duty at 7%");
  await expect(cost).toContainText("Total");
});

test("ready project has no GST line, and partner status is disclosed", async ({ page }) => {
  await page.goto("/projects/example-greens");
  await expect(page.getByRole("region", { name: "True cost" })).not.toContainText("GST");
  await expect(page.getByText("We work with this developer as a channel partner")).toBeVisible();
});

test("site-visit request from a project page reaches the thank-you page", async ({ page }) => {
  await page.goto("/projects/riverstone-heights");
  const form = page.getByRole("form", { name: /site visit/i });
  await form.getByLabel("Your name").fill("Test Buyer");
  await form.getByLabel("Mobile number").fill("9876543210");
  await form.getByLabel(/I agree/).check();
  await form.getByRole("button", { name: /book a free site visit/i }).click();
  await expect(page).toHaveURL(/\/thank-you\?form=site-visit/);
});

test("developer page lists its projects and its delivery record", async ({ page }) => {
  await page.goto("/developers/sample-realty");
  await expect(page.locator("h1")).toHaveText("Sample Realty LLP");
  await expect(page.getByRole("region", { name: "Delivery record" })).toContainText("18 months late");
  await expect(page.getByRole("link", { name: "Cedarleaf Residences" })).toBeVisible();
});

test("compare puts chosen projects side by side", async ({ page }) => {
  await page.goto("/projects/compare?p=riverstone-heights,cedarleaf-residences");
  await expect(page.locator("h1")).toHaveText("Compare projects");
  const table = page.getByRole("table");
  await expect(table).toContainText("Riverstone Heights");
  await expect(table).toContainText("Cedarleaf Residences");
  await expect(table).toContainText("Moved 8 months");
});

test("area page lists its projects and links to the filtered listing", async ({ page }) => {
  await page.goto("/pune/baner");
  const block = page.getByRole("region", { name: /New projects in Baner/ });
  await expect(block.getByRole("link", { name: "Riverstone Heights" })).toBeVisible();
  await expect(block.getByRole("link", { name: /all projects in Baner/i })).toHaveAttribute("href", "/projects?area=baner");
});

test.describe("on a desktop screen", () => {
  test.use({ isMobile: false, hasTouch: false, viewport: { width: 1280, height: 800 } });

  test("header links to new projects", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "New Projects" })).toHaveAttribute("href", "/projects");
});
});

test("decision aids: signals, budget check, commute pick and the checklist", async ({ page }) => {
  await page.goto("/projects/cedarleaf-residences");
  const glance = page.getByRole("region", { name: "At a glance" });
  await expect(glance).toContainText("Moved 8 months");
  await expect(glance).toContainText("2 of 2 past projects late");

  await page.getByLabel("Does it fit your budget?").fill("80");
  await expect(page.getByRole("region", { name: "True cost" })).toContainText("₹7.4 L over your budget.");

  await page.getByRole("button", { name: "Hinjewadi Phase 1" }).click();
  await expect(page.getByRole("region", { name: "Location and commute" })).toContainText("a short daily commute");

  for (let i = 0; i < 40; i++) await page.mouse.wheel(0, 500);
  await page.locator('[data-check-end="developer"]').scrollIntoViewIfNeeded();
  const list = page.getByRole("navigation", { name: "Your checklist" });
  if (await list.isVisible()) await expect(list).toContainText("All checked");
  else await expect(page.locator("[data-checklist-bar]")).toContainText("All checked");
});

test("project page compares the asking rate with the government ready reckoner rate", async ({ page }) => {
  await page.goto("/projects/cedarleaf-residences");
  const rr = page.getByTestId("ready-reckoner");
  await expect(rr.getByRole("heading", { name: "Government ready reckoner rate" })).toBeVisible();
  // 61,500 per sq m built-up × 1.2 ÷ 10.7639 = ₹6,856 per sq ft carpet
  await expect(rr).toContainText("₹6,856");
  await expect(rr).toContainText("Sample zone 4/1");
  await expect(rr).toContainText("whichever is higher");
});
