import { describe, expect, it, vi } from "vitest";
import { DEFAULT_CRM_PING_URL, crmPingUrl, pingCrm } from "@/lib/leads/crm-ping";

describe("CRM ping", () => {
  it("pings the CRM on Vercel, an override anywhere, and nothing locally or when off", () => {
    expect(crmPingUrl({ VERCEL_ENV: "production" })).toBe(DEFAULT_CRM_PING_URL);
    expect(crmPingUrl({ VERCEL_ENV: "preview" })).toBe(DEFAULT_CRM_PING_URL);
    expect(crmPingUrl({})).toBeNull();
    expect(crmPingUrl({ CRM_PING_URL: " https://example.com/x " })).toBe("https://example.com/x");
    expect(crmPingUrl({ CRM_PING_URL: "off", VERCEL_ENV: "production" })).toBeNull();
  });

  it("posts with no lead data and never throws", async () => {
    const ok = vi.fn(async () => new Response("{}", { status: 200 }));
    expect(await pingCrm("https://crm.test/nudge", ok as unknown as typeof fetch)).toBe(true);
    expect(ok).toHaveBeenCalledWith("https://crm.test/nudge", expect.objectContaining({ method: "POST" }));
    expect((ok.mock.calls[0] as unknown[])[1]).not.toHaveProperty("body");

    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = vi.fn(async () => { throw new Error("down"); });
    expect(await pingCrm("https://crm.test/nudge", broken as unknown as typeof fetch)).toBe(false);
    err.mockRestore();
  });
});
