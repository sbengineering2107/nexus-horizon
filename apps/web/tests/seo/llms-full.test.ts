import { describe, expect, test } from "vitest";
import { llmsFull } from "@/lib/seo/llms-full";
import { getPosts } from "@/lib/content/blog";

describe("llms-full.txt", () => {
  const text = llmsFull();

  test("includes every guide's body, services, areas and calculators", () => {
    for (const p of getPosts()) expect(text, p.slug).toContain(`### ${p.title}`);
    expect(text).toContain("### Resale & Secondary Market");
    expect(text).toContain("#### Baner");
    expect(text).toContain("### Home Loan EMI Calculator");
    expect(text).toContain("A031262605250");
    expect(text.length).toBeGreaterThan(60_000);
  });

  test("uses absolute links and drops placeholder notes", () => {
    expect(text).not.toMatch(/\]\(\/[a-z]/);
    expect(text.toLowerCase()).not.toContain("placeholder");
  });

  test("leaves out interactive component tags", () => {
    expect(text).not.toMatch(/^<[A-Z]/m);
  });

  test("describes enquiries, visits, registration checks and fees like the pages do", () => {
    expect(text).toContain("Enquiries welcome 24/7. Please contact us before visiting.");
    expect(text).toContain("https://www.maharera.maharashtra.gov.in/agents-search-result");
    expect(text).toContain("https://maharerait.maharashtra.gov.in/agent/view/290944");
    expect(text).toContain("the developer pays us a channel partner commission");
    expect(text).not.toMatch(/Monday to Saturday|Office hours/);
  });

  test("lists other references under their own labels, apart from official sources", () => {
    const start = text.indexOf("### Baner vs Wakad");
    const guide = text.slice(start, text.indexOf("\n### ", start + 1));
    const [official, other] = guide.split("Other references (not official sources");
    expect(official).toContain("Official sources:");
    expect(other).toContain("Listing prices (asking prices, not completed sales):");
    expect(other).toContain("https://housing.com/price-trends/property-rates-for-buy-in-wakad_pune-P2kiztglzttku35yi");
    expect(other).toContain("Market research (estimates and averages):");
    expect(other).not.toMatch(/\.gov\.in|\.nic\.in/);
  });

  test("keeps exactly one top-level heading", () => {
    expect(text.match(/^# /gm)).toHaveLength(1);
  });
});
