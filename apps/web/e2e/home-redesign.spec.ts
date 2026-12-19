import { expect, test } from "@playwright/test";

// Home page as set out in the December 2026 redesign guide (section 05). Replaces the earlier
// full-width-photo hero checks (home-v3.spec.ts).

test.describe("split hero on a laptop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test("copy on the left, the illustration on the right, natural height", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("[data-hero]");
    const h1 = (await hero.locator("h1").boundingBox())!;
    const img = (await hero.locator("img").first().boundingBox())!;
    expect(h1.x + h1.width).toBeLessThanOrEqual(img.x);
    await expect(hero.locator("h1")).toHaveText("Which Pune homes are worth a visit?");
    // Decorative artwork: no text alternative to read out.
    await expect(hero.locator("img").first()).toHaveAttribute("alt", "");
  });
});

test("on a phone the copy and actions come before the artwork", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const hero = page.locator("[data-hero]");
  const cta = (await hero.getByTestId("hero-enquiry").boundingBox())!;
  const img = (await hero.locator("img").first().boundingBox())!;
  expect(cta.y + cta.height).toBeLessThan(img.y);
  await expect(hero.getByRole("link", { name: /See a sample shortlist/ })).toHaveAttribute("href", "#sample-shortlist");
});

test("sample shortlist is labelled fictional and its totals add up", async ({ page }) => {
  await page.goto("/");
  const sample = page.locator("#sample-shortlist");
  await expect(sample).toContainText("Fictional example · no properties are being advertised");
  await expect(sample.getByTestId("sample-total-a")).toHaveText("₹96 lakh");
  await expect(sample.getByTestId("sample-total-b")).toHaveText("₹95 lakh");
  await sample.getByText("View the full cost breakdown").click();
  await expect(sample).toContainText("805 sq ft / 8 weeks");
  await expect(sample).toContainText("45 sq ft less carpet area");
});

test("each service has a page link and a separate choice that the callback link carries", async ({ page }) => {
  await page.goto("/");
  const services = page.locator("#services");
  await expect(services.locator('a[href="/services/commercial"]')).toBeVisible();
  const choose = services.getByRole("button", { name: "Choose for my call" });
  await expect(choose).toHaveCount(4);
  await choose.nth(2).click();
  await expect(services.getByRole("button", { name: "Chosen for my call" })).toHaveAttribute("aria-pressed", "true");
  const cta = services.getByTestId("service-enquiry");
  await expect(cta).toHaveText("Request a free call about Resale & Secondary Market");
  await expect(cta).toHaveAttribute("href", process.env.DATABASE_URL ? "/contact?service=resale" : /resale%20flat/);
  await services.getByRole("button", { name: "Clear selection" }).click();
  await expect(cta).toHaveText("Request a free call");
});

test("four steps and six calculators are listed", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("step-card")).toHaveCount(4);
  await expect(page.getByTestId("tool-card")).toHaveCount(6);
});
