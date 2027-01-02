import { expect, test } from "@playwright/test";

const MAPS = "https://maps.app.goo.gl/26VY3NgoPBhVfAjTA";
const REGISTER = "https://www.maharera.maharashtra.gov.in/agents-search-result";
const RECORD = "https://maharerait.maharashtra.gov.in/agent/view/290944";
const ld = async (page: import("@playwright/test").Page) =>
  (await page.locator('script[type="application/ld+json"]').allTextContents()).join(" ");

test("a buyer gets from Home to the registration number and both lookups", async ({ page }) => {
  await page.goto("/");
  await page.locator("main").getByRole("link", { name: "Check our registration" }).click();
  await expect(page).toHaveURL(/\/about#maharera-registration$/);
  const section = page.locator("#maharera-registration");
  await expect(section).toBeInViewport();
  await expect(section).toContainText("A031262605250");
  await expect(section.getByRole("link", { name: "Search the register" })).toHaveAttribute("href", REGISTER);
  await expect(section.getByRole("link", { name: "View agent record" })).toHaveAttribute("href", RECORD);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the registration number and lookups still show", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator("#maharera-registration")).toContainText("A031262605250");
    await expect(page.locator(`a[href="${REGISTER}"]`)).toBeVisible();
  });
});

for (const path of ["/contact", "/about"]) {
  test(`${path} invites enquiries at any time and asks visitors to get in touch first`, async ({ page }) => {
    await page.goto(path);
    const main = page.locator("main");
    await expect(main.getByText("Enquiries welcome 24/7").filter({ visible: true })).toHaveCount(1);
    await expect(main.getByText("We’ll get back to you right away.").filter({ visible: true })).toHaveCount(1);
    await expect(main.getByText("Please contact us before visiting.")).toBeVisible();
    const address = main.locator(`address a[href="${MAPS}"]`);
    await expect(address).toContainText("Near M-Connect, Bavdhan, Pune 411021");
  });
}

test("the old schedule, walk-in hours and office pin are published nowhere", async ({ page, request }) => {
  for (const path of ["/", "/about", "/contact"]) {
    await page.goto(path);
    await expect(page.getByTestId("footer-enquiries")).toHaveText("Enquiries welcome 24/7. Please contact us before visiting.");
    await expect(page.locator(`footer address`)).toContainText("Near M-Connect, Bavdhan, Pune 411021");
    const html = await page.content();
    expect(html, path).not.toMatch(/Mo-Sa|10:00-19:00|Monday to Saturday|73\.77336|73\.8746239/);
    const data = await ld(page);
    expect(data, path).not.toMatch(/"openingHours"|"GeoCoordinates"/);
    expect(data, path).toContain('"hoursAvailable"');
  }
  for (const file of ["/llms.txt", "/llms-full.txt"]) {
    const text = await (await request.get(file)).text();
    expect(text, file).toContain("Enquiries welcome 24/7. Please contact us before visiting.");
    expect(text, file).not.toMatch(/Monday to Saturday|Office hours/);
  }
});

test("fees are explained before an enquiry and without absolute promises", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("link", { name: "How we are paid" }).click();
  await expect(page).toHaveURL(/\/how-we-work#fees$/);
  const fees = page.locator("#fees");
  await expect(fees).toContainText("The developer pays us a channel partner commission");
  await expect(fees).toContainText("in writing before we start work");
  await expect(fees).toContainText("not a legal opinion");
  for (const path of ["/services", "/services/new-projects", "/services/ready-to-move", "/faq", "/how-we-work"]) {
    await page.goto(path);
    expect(await page.content(), path).not.toMatch(/same as booking direct|nothing extra|no construction risk|at no cost to you/i);
  }
});

test("Baner vs Wakad keeps other references apart from official sources", async ({ page }) => {
  await page.goto("/blog/baner-vs-wakad");
  const refs = page.getByTestId("post-references");
  const summary = refs.locator("summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(refs).toContainText("These are not official sources.");
  await expect(refs.getByRole("heading", { name: /Listing prices/ })).toBeVisible();
  const hrefs = await refs.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
  expect(hrefs.length).toBeGreaterThanOrEqual(6);
  expect(new Set(hrefs).size).toBe(hrefs.length);
  for (const href of hrefs) expect(href).toMatch(/^https:\/\/(?![^/]*(\.gov\.in|\.nic\.in|\.bank\.in)\/)/);
  // The price table itself links to the pages its figures came from.
  const tables = page.locator("article table");
  await expect(tables.filter({ hasText: "asking prices on listings" }).locator('a[href*="housing.com/price-trends"]')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("every guide links its byline to how guides are sourced", async ({ page }) => {
  await page.goto("/blog/cheap-fast-or-good-flat-pune");
  // All of this guide's sources are official, so there is no second group.
  await expect(page.getByTestId("post-references")).toHaveCount(0);
  await page.getByRole("link", { name: "How we source our guides" }).click();
  await expect(page).toHaveURL(/\/about#how-we-source-guides$/);
  await expect(page.locator("#how-we-source-guides")).toContainText("Found something wrong?");
});
