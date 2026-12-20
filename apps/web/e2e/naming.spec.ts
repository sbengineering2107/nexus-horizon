import { expect, test } from "@playwright/test";

const SLUGS = [
  "emi-calculator",
  "home-loan-calculator",
  "loan-eligibility-calculator",
  "loan-transfer-calculator",
  "stamp-duty-calculator",
  "rental-yield-calculator",
];

test("footer and hero show the MahaRERA number A031262605250", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("maharera")).toContainText("A031262605250");
  // v2: the number sits in the white trust row directly under the hero.
  await expect(page.getByRole("list", { name: "Why you can trust us" })).toContainText("A031262605250");
});

test.describe("desktop menu", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test("uses the home-buyer labels and links", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" }).first();
    // Order and labels from the December 2026 redesign guide (section 04).
    const expected: [string, string][] = [
      ["Services", "/services"],
      ["Commercial", "/services/commercial"],
      ["Pune areas", "/pune"],
      ["Calculators", "/calculators"],
      ["Buyer guides", "/blog"],
      ["About us", "/about"],
    ];
    for (const [name, href] of expected) await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    const labels = (await nav.getByRole("link").allInnerTexts()).filter((l) => l !== "New projects");
    expect(labels).toEqual(expected.map(([n]) => n));
    // v2 (section 04): the header carries a direct phone link; the callback request lives in the page.
    const phone = page.locator("header").getByRole("link", { name: "Call 87884 32367" });
    await expect(phone).toBeVisible();
    await expect(phone).toHaveAttribute("href", "tel:+918788432367");
    await expect(page.locator("header").getByRole("button", { name: "Menu" })).toHaveCount(0);
  });
});

test("calculators live under /calculators", async ({ page }) => {
  const res = await page.goto("/calculators");
  expect(res?.status()).toBe(200);
  for (const slug of SLUGS) {
    await expect(page.locator(`main a[href="/calculators/${slug}"]`).first()).toBeAttached();
  }
});

test("old /tools addresses redirect permanently", async ({ request }) => {
  const cases: [string, string][] = [
    ["/tools", "/calculators"],
    ["/tools/emi-calculator", "/calculators/emi-calculator"],
  ];
  for (const [from, to] of cases) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toBe(to);
  }
});

test("the four steps keep their labels in order", async ({ page }) => {
  await page.goto("/");
  const titles = await page.getByTestId("step-card").locator("h3").allInnerTexts();
  expect(titles).toEqual(["Tell us your brief", "Get a shortlist", "Visit together", "Decide and close"]);
});
