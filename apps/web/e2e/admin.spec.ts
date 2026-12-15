import { expect, test } from "@playwright/test";

// Needs ADMIN_DEV_LOGIN_LINKS=1 and ADMIN_OWNER_EMAIL=owner@example.com on the test server.
test.describe.configure({ mode: "serial" });
test.use({ isMobile: false, hasTouch: false, viewport: { width: 1280, height: 900 } });

const nav = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Team area" });

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("Email").fill("owner@example.com");
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  const link = page.getByRole("link", { name: /\/admin\/auth\?token=/ });
  await expect(link).toBeVisible();
  await link.click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Projects", level: 1 })).toBeVisible();
}

test("a stranger gets the same reply and no link", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("stranger@example.com");
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByText("Check your email")).toBeVisible();
  await expect(page.getByRole("link", { name: /token=/ })).toHaveCount(0);
});

test("owner signs in, adds a developer and a draft project, and sees what blocks publishing", async ({ page }) => {
  await signIn(page);

  await nav(page).getByRole("link", { name: "Developers" }).click();
  const devForm = page.locator("form").filter({ has: page.getByRole("button", { name: "Add developer" }) });
  await devForm.getByLabel("Name").fill("E2E Builders");
  await devForm.getByLabel(/About/).fill("A test developer used by the automated tests of the team area. Not a real company.");
  await devForm.getByRole("button", { name: "Add developer" }).click();
  await expect(devForm.getByText("Saved.")).toBeVisible();

  await nav(page).getByRole("link", { name: "Projects" }).click();
  await page.getByRole("link", { name: "Add project" }).click();
  await page.getByLabel("Project name").fill("E2E Heights");
  await page.getByRole("combobox", { name: "Developer" }).selectOption({ label: "E2E Builders" });
  await page.getByRole("combobox", { name: "Area" }).selectOption({ label: "Aundh" });
  await page.getByRole("textbox", { name: "Address", exact: true }).fill("Test road, Aundh, Pune");
  await page.getByRole("combobox", { name: /^Status/ }).selectOption("new-launch");
  await page.getByLabel(/Short summary/).fill("A test project created by the automated tests of the team area, never published.");
  await page.getByRole("textbox", { name: /^Source/ }).fill("Test price sheet");
  await page.getByRole("button", { name: "Add flat type" }).click();
  await page.getByRole("textbox", { name: /^Name e.g/ }).last().fill("2 BHK");
  await page.getByLabel("Carpet sq ft").fill("750");
  await page.getByLabel("Price, ₹ lakh").fill("95");
  await page.getByRole("button", { name: "Create draft" }).click();

  await expect(page).toHaveURL(/\/admin\/projects\/e2e-heights/);
  const panel = page.getByTestId("workflow");
  await expect(panel).toContainText("Draft");
  await expect(panel).toContainText("Project background");
  await expect(panel).toContainText("MahaRERA registration number");
  await expect(panel.getByRole("button", { name: "Publish" })).toBeDisabled();

  // As a pre-launch project with a background, nothing blocks it any more.
  await page.getByRole("combobox", { name: /^Status/ }).selectOption("pre-launch");
  await page.getByLabel(/Project background/).fill("A pre-launch test project. Used only to check that the publish gate opens once the required items are filled in.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved.", { exact: true })).toBeVisible();
  await page.reload();
  await expect(panel).toContainText("Everything required is in place.");
  await expect(panel.getByRole("button", { name: "Publish" })).toBeEnabled();
  await panel.getByRole("button", { name: "Mark ready for review" }).click();
  await expect(panel).toContainText("Ready for review");
});

test("owner creates a WhatsApp sign-in link for a new team member", async ({ page }) => {
  await signIn(page);
  await nav(page).getByRole("link", { name: "Team" }).click();
  await page.getByLabel("Name").fill("Riya");
  await page.getByLabel("Email").fill("riya@example.com");
  await page.getByRole("button", { name: "Add member" }).click();
  const row = page.getByRole("listitem").filter({ hasText: "riya@example.com" });
  await row.getByRole("button", { name: "Create sign-in link" }).click();
  await expect(row.getByTestId("member-link")).toContainText("/admin/auth?token=");
});

test("owner loads the prepared projects as drafts", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: "Load prepared projects" }).click();
  await expect(page.getByText("Prepared projects loaded as drafts.")).toBeVisible();
  const row = page.getByRole("link", { name: /Kumar Parth Towers/ });
  await expect(row).toContainText("Draft");
  await expect(row).toContainText("needed to publish");
});
