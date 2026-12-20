import { expect, test } from "@playwright/test";

// Mobile contact bar (redesign guide section 16). Replaces floating-contact.spec.ts.
const text = (href: string | null) => decodeURIComponent((href ?? "").split("?text=")[1] ?? "");
const shown = async (page: import("@playwright/test").Page) =>
  page.getByTestId("mobile-contact-bar").evaluate((el) => !(el as HTMLElement).inert);

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("offers a free callback and WhatsApp with the page's own message", async ({ page }) => {
    await page.goto("/pune/baner");
    // Hidden while the page's own primary callback button is on screen...
    await expect.poll(() => shown(page)).toBe(false);
    await page.evaluate(() => window.scrollTo(0, 1400));
    await expect.poll(() => shown(page)).toBe(true);
    const bar = page.getByTestId("mobile-contact-bar");
    const wa = bar.getByRole("link", { name: "WhatsApp" });
    expect(text(await wa.getAttribute("href"))).toContain("Baner guide");
    const box = (await bar.getByRole("link", { name: "Request a free call" }).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(48);
    await page.goto("/calculators/emi-calculator");
    expect(text(await page.getByTestId("mobile-contact-bar").getByRole("link", { name: "WhatsApp" }).getAttribute("href"))).toContain("EMI Calculator");
  });

  test("never on contact, policy or error pages", async ({ page }) => {
    for (const path of ["/contact", "/privacy-policy", "/terms", "/no-such-page"]) {
      await page.goto(path);
      if (path === "/no-such-page") await expect.poll(() => shown(page)).toBe(false);
      else await expect(page.getByTestId("mobile-contact-bar"), path).toHaveCount(0);
    }
  });

  test("steps aside while the menu is open and while typing", async ({ page }) => {
    await page.goto("/blog/baner-vs-wakad");
    await page.evaluate(() => window.scrollTo(0, 1400));
    await expect.poll(() => shown(page)).toBe(true);
    await page.getByRole("button", { name: "Menu" }).click();
    await expect.poll(() => shown(page)).toBe(false);
    await page.keyboard.press("Escape");
    await expect.poll(() => shown(page)).toBe(true);
    await page.goto("/calculators/emi-calculator");
    await page.getByLabel("Loan amount (₹)").focus();
    await expect.poll(() => shown(page)).toBe(false);
  });

  test("on phones the header has no callback or phone button; the bar and page carry them", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header a[href^='tel:']")).toBeHidden();
    await expect(page.locator("header").getByRole("link", { name: "Request a free call" })).toHaveCount(0);
  });
});

test("not shown on tablets and wider", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/blog/baner-vs-wakad");
  await expect(page.getByTestId("mobile-contact-bar")).toBeHidden();
  // The header shows the direct phone link from 768 px.
  await expect(page.locator("header").getByRole("link", { name: "Call 87884 32367" })).toBeVisible();
});
