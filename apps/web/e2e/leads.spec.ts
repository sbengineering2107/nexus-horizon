import { expect, test, type Page } from "@playwright/test";

// These run against a build with DATABASE_URL set (PGlite locally and in CI).
test.skip(!process.env.DATABASE_URL, "lead forms are only built when DATABASE_URL is set");
const unique = () => `Test ${Date.now().toString(36)}`;

async function fillQuick(page: Page, scope = page.locator("main")) {
  await scope.getByLabel("Your name").fill(unique());
  await scope.getByLabel("Mobile number").fill("98765 43210");
  await scope.getByRole("checkbox").check();
}

test("service page quick form submits and lands on the thank-you page", async ({ page }) => {
  await page.goto("/services/resale");
  const form = page.getByTestId("lead-form-quick");
  await expect(form.locator('input[name="service"]')).toHaveValue("resale");
  await fillQuick(page, form);
  await form.getByRole("button", { name: "Request a free call" }).click();
  await expect(page).toHaveURL(/\/thank-you\?form=quick$/);
  await expect(page.locator("h1")).toContainText("Request received. An advisor will contact you.");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("contact page consultation form sends the optional details too", async ({ page }) => {
  await page.goto("/contact");
  const form = page.getByTestId("lead-form-consultation");
  await fillQuick(page, form);
  // Optional details sit behind "Add property details" (redesign guide section 16).
  await form.getByText("Add property details").click();
  await form.getByRole("textbox", { name: "Email (optional)" }).fill("asha@example.com");
  await form.getByLabel("What are you looking for?").selectOption("new-projects");
  await form.getByLabel("Budget").selectOption("50l-1cr");
  await form.getByLabel("When do you plan to buy?").selectOption("3-months");
  await form.getByLabel("Anything else we should know?").fill("2 BHK near the metro, please.");
  await form.getByRole("button", { name: "Request a free call" }).click();
  await expect(page).toHaveURL(/\/thank-you\?form=consultation$/);
});

test("preferred areas: tap several, add a neighbour, search the rest, up to five", async ({ page }) => {
  await page.goto("/contact");
  const form = page.getByTestId("lead-form-consultation");
  const picker = form.getByTestId("area-picker");
  const value = form.locator('input[name="area"]');
  await expect(picker.getByRole("group", { name: "Nearby areas" })).toHaveCount(0);
  await picker.getByRole("button", { name: "Baner", exact: true }).click();
  await picker.getByRole("button", { name: "Wakad", exact: true }).click();
  await expect(value).toHaveValue("Baner, Wakad");
  await picker.getByRole("group", { name: "Nearby areas" }).getByRole("button", { name: "Add Aundh" }).click();
  await expect(picker.getByRole("button", { name: "Aundh", exact: true })).toBeFocused();
  // Enter picks the first match and does not send the form.
  const search = picker.getByLabel("Search all areas");
  await search.fill("warj");
  await search.press("Enter");
  await expect(value).toHaveValue("Baner, Wakad, Aundh, Warje");
  await expect(page).toHaveURL(/\/contact$/);
  await picker.getByRole("button", { name: "Kharadi", exact: true }).click();
  await expect(picker).toContainText("5 picked, the most you can choose");
  await expect(picker.getByRole("button", { name: "Hadapsar", exact: true })).toBeDisabled();
  await picker.getByRole("button", { name: "Warje", exact: true }).click();
  await expect(value).toHaveValue("Baner, Wakad, Aundh, Kharadi");
  await fillQuick(page, form);
  await form.getByRole("button", { name: "Request a free call" }).click();
  await expect(page).toHaveURL(/\/thank-you\?form=consultation$/);
});

test("calculator form carries the current result as its message", async ({ page }) => {
  await page.goto("/calculators/emi-calculator");
  const form = page.getByTestId("lead-form-calculator");
  await expect(form.locator('input[name="message"]')).toHaveValue(/EMI calculator: loan/);
  await fillQuick(page, form);
  await form.getByRole("button", { name: "Ask an advisor to check this" }).click();
  await expect(page).toHaveURL(/\/thank-you\?form=calculator$/);
});

test("every request-a-call form asks the same questions as the contact page", async ({ page }) => {
  const questions = async (path: string) => {
    await page.goto(path);
    const form = page.locator("main form[data-testid^='lead-form']");
    await expect(form, path).toHaveCount(1);
    const names = await form
      .locator("input, select, textarea")
      .evaluateAll((els) => (els as HTMLInputElement[]).map((el) => el.name).filter((n) => n && !["formType", "sourcePage", "nh_hp_extra"].includes(n)));
    return [...new Set(names)].sort();
  };
  const contact = await questions("/contact");
  expect(contact).toEqual(["area", "budgetRange", "consent", "email", "message", "name", "phone", "service", "timeline"]);
  const paths = await page.request.get("/sitemap.xml").then(async (r) => [...(await r.text()).matchAll(/<loc>https?:\/\/[^/]+(\/(?:blog|services|calculators)\/[^<]+)<\/loc>/g)].map((m) => m[1]!));
  const withForm = paths.filter((p) => !p.startsWith("/blog/category/"));
  expect(withForm.length).toBeGreaterThanOrEqual(19);
  for (const path of withForm) expect(await questions(path), path).toEqual(contact);
});

test("calculator form keeps the result and the visitor's own note", async ({ page }) => {
  await page.goto("/calculators/emi-calculator");
  const form = page.getByTestId("lead-form-calculator");
  await fillQuick(page, form);
  await form.getByRole("button", { name: "Baner", exact: true }).click();
  await form.getByText("Add property details").click();
  await form.getByLabel("Anything else we should know?").fill("Call after 6 pm.");
  await expect(form).toContainText("Also sent: Anything else we should know?.");
  const sent = page.waitForRequest((r) => r.method() === "POST" && r.url().includes("/calculators/emi-calculator"));
  await form.getByRole("button", { name: "Ask an advisor to check this" }).click();
  const body = (await sent).postData() ?? "";
  expect(body).toContain("EMI calculator: loan");
  expect(body).toContain("Call after 6 pm.");
  await expect(page).toHaveURL(/\/thank-you\?form=calculator$/);
});

test("fields are checked as you go: error on leaving the field, cleared live once fixed", async ({ page }) => {
  await page.goto("/services/resale");
  const form = page.getByTestId("lead-form-quick");
  const phone = form.getByLabel("Mobile number");
  await phone.fill("12345");
  await form.getByLabel("Your name").focus(); // leave the phone field
  await expect(form.locator('[data-field-error="phone"]')).toContainText("10-digit Indian mobile number");
  await expect(phone).toHaveAttribute("aria-invalid", "true");
  // Fixing it clears the error while typing, without submitting, and confirms the number.
  await phone.fill("98765 43210");
  await expect(form.locator('[data-field-error="phone"]')).toHaveCount(0);
  await expect(form.locator('[data-field-hint="phone"]')).toHaveText("We'll call +91 98765 43210");
  await expect(page).toHaveURL(/\/services\/resale$/);
});

test("a preset service on the contact page needs no extra step, and direct visits have none", async ({ page }) => {
  await page.goto("/contact");
  const form = page.getByTestId("lead-form-consultation");
  await expect(form).not.toContainText("Looking for:");
  await expect(form.getByLabel("What are you looking for?")).toHaveValue("");
});

test("an invalid optional detail opens the details section and is focused", async ({ page }) => {
  await page.goto("/contact");
  const form = page.getByTestId("lead-form-consultation");
  await fillQuick(page, form);
  await form.getByText("Add property details").click();
  await form.getByRole("textbox", { name: "Email (optional)" }).fill("not-an-email");
  await form.getByText("Add property details").click(); // close it again
  await form.getByRole("button", { name: "Request a free call" }).click();
  const email = form.getByRole("textbox", { name: "Email (optional)" });
  await expect(email).toBeVisible();
  await expect(email).toBeFocused();
  await expect(email).toHaveValue("not-an-email");
  await expect(page).toHaveURL(/\/contact$/);
});

test("one style of messages: no browser pop-ups, all errors inline on submit", async ({ page }) => {
  await page.goto("/services/resale");
  const form = page.getByTestId("lead-form-quick");
  await expect(form).toHaveAttribute("novalidate", "");
  await form.getByLabel("Your name").fill("A");
  await form.getByRole("button", { name: "Request a free call" }).click();
  await expect(form.locator('[data-field-error="name"]')).toHaveText("Please enter your name");
  await expect(form.locator('[data-field-error="phone"]')).toBeVisible();
  await expect(form.locator('[data-field-error="consent"]')).toHaveText("Please agree so we can contact you");
  await expect(form.getByRole("alert")).toContainText("3 highlighted fields");
  // Nothing was sent, what was typed is kept, and focus is on the first problem.
  await expect(page).toHaveURL(/\/services\/resale$/);
  await expect(form.getByLabel("Your name")).toHaveValue("A");
  await expect(form.getByLabel("Your name")).toBeFocused();
  // Ticking consent clears its error immediately.
  await form.getByRole("checkbox").check();
  await expect(form.locator('[data-field-error="consent"]')).toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Static pages can't echo server messages back without JavaScript, but the server still
  // refuses invalid data (field-by-field messages are covered by the unit tests).
  test("the server still refuses invalid data", async ({ page }) => {
    await page.goto("/services/resale");
    const form = page.getByTestId("lead-form-quick");
    await form.getByLabel("Your name").fill("A");
    await form.getByLabel("Mobile number").fill("12345");
    await form.getByRole("button", { name: "Request a free call" }).click();
    await page.waitForLoadState("load");
    await expect(page).not.toHaveURL(/thank-you/);
  });
});

test("a filled honeypot is accepted silently", async ({ page }) => {
  await page.goto("/services/new-projects");
  const form = page.getByTestId("lead-form-quick");
  await fillQuick(page, form);
  await form.locator('input[name="nh_hp_extra"]').evaluate((el: HTMLInputElement) => (el.value = "http://spam.example"));
  await form.getByRole("button", { name: "Request a free call" }).click();
  await expect(page).toHaveURL(/\/thank-you/);
});

test("first visit stores attribution in a first-party cookie", async ({ page, context }) => {
  await page.goto("/pune/baner?utm_source=google&utm_medium=cpc&gclid=xyz");
  await expect
    .poll(async () => (await context.cookies()).find((c) => c.name === "nh_attr")?.value ?? "")
    .toContain("google");
  const cookie = (await context.cookies()).find((c) => c.name === "nh_attr")!;
  const data = JSON.parse(decodeURIComponent(cookie.value));
  expect(data).toMatchObject({ utm_source: "google", utm_medium: "cpc", gclid: "xyz", landing_page: "/pune/baner" });
  expect(cookie.sameSite).toBe("Lax");
});

test("area guides stay information-only (no lead form)", async ({ page }) => {
  await page.goto("/pune/baner");
  await expect(page.locator("form[data-testid^='lead-form']")).toHaveCount(0);
});

test("home Request a free call opens the contact page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  // v2: the callback request is in the page; the header keeps a direct phone link.
  await expect(page.getByTestId("hero-enquiry")).toHaveAttribute("href", "/contact");
});

test.describe("consultation buttons lead to the forms", () => {
  test("blog article sidebar has a call-back form instead of a WhatsApp button", async ({ page }) => {
    await page.goto("/blog/total-cost-of-buying-a-flat-in-pune");
    const box = page.locator("#call-back");
    await expect(box.getByTestId("lead-form-quick")).toBeVisible();
    await expect(box.locator('input[name="sourcePage"]')).toHaveValue("/blog/total-cost-of-buying-a-flat-in-pune");
    await box.getByText("Add property details").click();
    await expect(box.getByLabel("What are you looking for?")).toBeVisible();
  });

  test("home picker opens the contact form with the chosen service selected", async ({ page }) => {
    await page.goto("/");
    const services = page.locator("#services");
    await services.getByRole("button", { name: "Select for my call: Resale & Secondary Market" }).click();
    const cta = page.getByTestId("service-enquiry");
    await expect(cta).toHaveAttribute("href", "/contact?service=resale");
    await cta.click();
    await expect(page).toHaveURL(/\/contact\?service=resale$/);
    const form = page.getByTestId("lead-form-consultation");
    await expect(form.getByLabel("What are you looking for?")).toHaveValue("resale");
    // The preset choice is shown once as an editable summary; "Change" opens and focuses the real selector.
    await expect(form).toContainText("Looking for: Resale & Secondary Market");
    await form.getByRole("button", { name: /Change/ }).click();
    await expect(form.getByLabel("What are you looking for?")).toBeFocused();
  });

  test("calculator 'Talk to an expert' takes you to the form under the result", async ({ page }) => {
    for (const path of ["/calculators/emi-calculator", "/calculators/stamp-duty-calculator", "/calculators/rental-yield-calculator"]) {
      await page.goto(path);
      const cta = page.getByRole("link", { name: "Talk to an expert" });
      await expect(cta, path).toHaveAttribute("href", "#calc-lead");
      await cta.click();
      await expect(page.getByTestId("lead-form-calculator").getByLabel("Your name"), path).toBeFocused();
    }
  });

  test("no page's consultation button opens WhatsApp", async ({ page }) => {
    for (const path of ["/", "/services/resale", "/blog", "/blog/baner-vs-wakad", "/about", "/how-we-work", "/faq", "/calculators", "/calculators/emi-calculator", "/pune"]) {
      await page.goto(path);
      const hrefs = await page
        .locator("main a")
        .filter({ hasText: /consultation|talk to an expert|get advice|request a free call/i })
        .evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
      for (const h of hrefs) expect(h, `${path}: ${h}`).not.toMatch(/wa\.me/);
    }
  });
});

test("the consent text links to the privacy policy", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByTestId("lead-form-consultation").getByRole("link", { name: "privacy policy" })).toHaveAttribute("href", "/privacy-policy");
});
