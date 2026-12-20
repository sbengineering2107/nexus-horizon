import { expect, test } from "@playwright/test";

// Behaviour added by the December 2026 redesign (guide sections 07, 09, 12 and 13).

test("area finder: counts, region filters, search, no results and clear", async ({ page }) => {
  await page.goto("/pune");
  const filters = page.getByRole("group", { name: "Filter by region" });
  await expect(filters.getByRole("button", { name: "All (28)" })).toHaveAttribute("aria-pressed", "true");
  await expect(filters.getByRole("button", { name: "West Pune (15)" })).toBeVisible();
  await expect(filters.getByRole("button", { name: "East Pune (13)" })).toBeVisible();
  const visibleCards = () => page.locator("ul[data-zone] > li:visible");
  await expect(visibleCards()).toHaveCount(28);

  await filters.getByRole("button", { name: "East Pune (13)" }).click();
  await expect(visibleCards()).toHaveCount(13);

  const search = page.getByLabel("Find a Pune area");
  await search.fill("  wadgaon-SHERI ");
  await expect(visibleCards()).toHaveCount(1);
  await expect(visibleCards().first()).toContainText("Wadgaon Sheri");

  await search.fill("baner"); // a West area while East is selected
  await expect(page.getByText("No matching areas. Try another spelling or clear the filters.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).first().click();
  await expect(search).toHaveValue("");
  await expect(visibleCards()).toHaveCount(28);
});

test("area finder restores its filters when you come back", async ({ page }) => {
  await page.goto("/pune");
  await page.getByRole("group", { name: "Filter by region" }).getByRole("button", { name: "West Pune (15)" }).click();
  await page.getByLabel("Find a Pune area").fill("pimple");
  await page.getByRole("link", { name: "Pimple Saudagar" }).click();
  await expect(page).toHaveURL(/\/pune\/pimple-saudagar$/);
  await page.goBack();
  await expect(page.getByLabel("Find a Pune area")).toHaveValue("pimple");
  await expect(page.getByRole("button", { name: "West Pune (15)" })).toHaveAttribute("aria-pressed", "true");
});

test("Hinjewadi keeps its outside-municipal caveat before the calculator link", async ({ page }) => {
  await page.goto("/pune/hinjewadi");
  const notice = page.locator("[data-civic]");
  await expect(notice).toContainText("Stamp duty outside municipal limits can differ");
  await page.goto("/pune/baner");
  await expect(page.locator("[data-civic]")).toContainText("As a municipal area");
});

test("article contents link to every H2 and open at the right place", async ({ page }) => {
  await page.goto("/blog/hinjewadi-vs-kharadi-for-it-professionals");
  // Below 1024 px the contents are a compact disclosure; open it first.
  const disclosure = page.locator("details").filter({ has: page.locator("summary", { hasText: "On this page" }) });
  if (!(await disclosure.evaluate((d: HTMLDetailsElement) => d.open))) await disclosure.locator("summary").click();
  const toc = page.getByRole("navigation", { name: "On this page" });
  const links = toc.getByRole("link");
  const n = await links.count();
  expect(n).toBeGreaterThan(5);
  const h2s = await page.locator("article .prose-nh h2").count();
  expect(n).toBe(h2s);
  for (let i = 0; i < n; i++) {
    const href = (await links.nth(i).getAttribute("href"))!;
    await expect(page.locator(href)).toHaveCount(1);
  }
  const ids = await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id));
  expect(new Set(ids).size).toBe(ids.length);
});

test.describe("wide tables on a small phone", () => {
  test.use({ viewport: { width: 320, height: 720 } });
  test("the six-column table scrolls inside its own box, by keyboard too", async ({ page }) => {
    await page.goto("/blog/hinjewadi-vs-kharadi-for-it-professionals");
    const table = page.locator("table[data-cols='6']");
    const region = page.getByRole("region", { name: "What do homes cost and rent for?" });
    await expect(region).toBeVisible();
    await expect(table.locator("thead th").first()).toHaveText("Measure");
    await expect(table.locator("thead th").last()).toHaveText("Source");
    const pageOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(pageOverflow).toBeLessThanOrEqual(0);
    await region.focus();
    const max = await region.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(max).toBeGreaterThan(0);
    for (let i = 0; i < 40; i++) await page.keyboard.press("ArrowRight");
    // Keyboard scrolling animates; wait for it to reach the Source column.
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThanOrEqual(max - 2);
    for (let i = 0; i < 40; i++) await page.keyboard.press("ArrowLeft");
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeLessThanOrEqual(1);
    await expect(table.locator("tbody th").first()).toHaveAttribute("scope", "row");
  });
});

test("an emptied calculator field withholds the result until corrected", async ({ page }) => {
  await page.goto("/calculators/emi-calculator");
  await expect(page.getByTestId("emi-value")).toHaveText("₹43,391");
  const amount = page.getByLabel("Loan amount (₹)");
  await amount.fill("");
  await expect(page.getByTestId("emi-value")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("NaN");
  await expect(page.getByText("Enter a number to see the result.")).toBeVisible();
  await amount.fill("5000000");
  await expect(page.getByTestId("emi-value")).toHaveText("₹43,391");
});

test("calculator baselines from the redesign handoff still hold", async ({ page }) => {
  await page.goto("/calculators/loan-eligibility-calculator");
  await expect(page.getByTestId("elig-max")).toHaveText("₹74,90,005");
  await page.goto("/calculators/home-loan-calculator");
  await expect(page.getByTestId("plan-loan")).toHaveText("₹80,00,000");
  await expect(page.getByTestId("plan-emi")).toHaveText("₹69,426");
  await expect(page.getByTestId("schedule-row")).toHaveCount(20);
  await page.getByLabel("Tenure (years)").fill("15");
  await expect(page.getByTestId("schedule-row")).toHaveCount(15);
  await page.goto("/calculators/emi-calculator");
  await expect(page.getByTestId("emi-interest")).toHaveText("₹54,13,879");
  await page.goto("/calculators/loan-transfer-calculator");
  await expect(page.getByTestId("transfer-net")).toHaveText("₹4,03,293");
  await page.goto("/calculators/stamp-duty-calculator");
  await expect(page.getByTestId("duty-total")).toHaveText("₹5,90,000");
  await page.goto("/calculators/rental-yield-calculator");
  await expect(page.getByTestId("yield-gross")).toHaveText("3.75%");
  await expect(page.getByTestId("yield-net")).toHaveText("2.84%");
  await expect(page.locator("main")).toContainText("₹2,27,000");
  await expect(page.locator("main")).toContainText("Lost to vacancy (1 month)");
});

test("a negative transfer saving drops the positive verdict", async ({ page }) => {
  await page.goto("/calculators/loan-transfer-calculator");
  await page.getByLabel("Transfer charges (₹)").fill("900000");
  await expect(page.getByTestId("transfer-verdict")).toHaveText("Probably not worth transferring");
  await expect(page.getByTestId("transfer-net")).toContainText("-");
});
