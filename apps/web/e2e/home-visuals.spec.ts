import { expect, test } from "@playwright/test";

// Hero and service-picker checks moved to home-redesign.spec.ts with the December 2026 redesign
// (the illustration is decorative, so it has an empty alt; services no longer carry photos).

test("footer says images are illustrative", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Images are illustrative");
});
