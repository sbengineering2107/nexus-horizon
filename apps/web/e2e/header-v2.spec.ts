import { expect, test } from "@playwright/test";

// Shared header at each layout (redesign guide v2, sections 04 and 20 R02).
const SIX = ["Services", "Commercial", "Pune areas", "Calculators", "Buyer guides", "About us"];

const state = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const vis = (e: Element | null) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
    const links = [...document.querySelectorAll("header nav a[data-primary]")].filter(vis);
    return {
      links: links.map((a) => a.textContent),
      rows: new Set(links.map((a) => Math.round(a.getBoundingClientRect().top))).size,
      menu: vis(document.querySelector("header button[aria-controls]")),
      phone: vis(document.querySelector("header a[href^='tel:']")),
      height: document.querySelector("header")!.getBoundingClientRect().height,
    };
  });

for (const [w, minH] of [
  [768, 104],
  [1023, 104],
  [1024, 72],
  [1280, 80],
  [1440, 80],
] as const) {
  test(`${w} px: all six destinations and the phone link, no Menu button`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/pune");
    await page.evaluate(() => document.fonts.ready);
    const s = await state(page);
    for (const name of SIX) expect(s.links).toContain(name);
    expect(s.menu).toBe(false);
    expect(s.phone).toBe(true);
    expect(s.height).toBeGreaterThanOrEqual(minH);
    // The Menu button is not in the tab order either.
    await expect(page.locator("header button[aria-controls]")).toBeHidden();
  });
}

test("767 px uses the Menu button and hides the phone link", async ({ page }) => {
  await page.setViewportSize({ width: 767, height: 900 });
  await page.goto("/");
  // Before scripts run the links stay visible; the Menu button appears once the header is enhanced.
  await page.locator(".nh-toolbar[data-enhanced]").waitFor({ state: "attached" });
  const s = await state(page);
  expect(s.menu).toBe(true);
  expect(s.phone).toBe(false);
  expect(s.links).toHaveLength(0);
});

test("an open phone menu does not hide the links after widening to 768 px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.setViewportSize({ width: 820, height: 900 });
  await expect.poll(async () => (await state(page)).links.length).toBeGreaterThanOrEqual(6);
});

test("the current section is marked; Commercial wins over Services", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/services/commercial");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "Commercial", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Services", exact: true })).not.toHaveAttribute("aria-current", /.+/);
  await page.goto("/services/resale");
  await expect(nav.getByRole("link", { name: "Services", exact: true })).toHaveAttribute("aria-current", "location");
});

test("major boundaries: opaque 1 px slate line with a 48 px gold cap", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const lines = page.locator(".nh-boundary");
  expect(await lines.count()).toBeGreaterThanOrEqual(6);
  const s = await lines.first().evaluate((el) => {
    const cs = getComputedStyle(el);
    const cap = getComputedStyle(el, "::before");
    return { h: el.getBoundingClientRect().height, bg: cs.backgroundColor, op: cs.opacity, capW: cap.width, capBg: cap.backgroundColor, hidden: el.closest("[aria-hidden=true]") !== null };
  });
  expect(s).toEqual({ h: 1, bg: "rgb(120, 133, 149)", op: "1", capW: "48px", capBg: "rgb(201, 162, 39)", hidden: true });
});
