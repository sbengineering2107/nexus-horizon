import { expect, test } from "@playwright/test";

// Refreshing every page (after an import or a publish) must not break pages built from content files.
test("pages still load after a full refresh", async ({ request }) => {
  const secret = process.env.REVALIDATE_SECRET;
  test.skip(!secret, "needs REVALIDATE_SECRET on the test server");
  const res = await request.post("/api/revalidate", { headers: { authorization: `Bearer ${secret}` } });
  expect(res.ok()).toBe(true);
  for (const path of ["/blog/total-cost-of-buying-a-flat-in-pune", "/services/resale", "/pune/baner", "/blog/category/buying-guides", "/projects/riverstone-heights"]) {
    for (let i = 0; i < 2; i++) expect((await request.get(path)).status(), path).toBe(200);
  }
  expect((await request.get("/blog/no-such-guide")).status()).toBe(404);
});
