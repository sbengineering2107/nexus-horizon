import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath }));

const { POST } = await import("@/app/api/revalidate/route");

const call = (auth?: string) =>
  POST(new Request("https://example.com/api/revalidate", { method: "POST", headers: auth ? { authorization: auth } : {} }));

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    revalidatePath.mockClear();
    vi.stubEnv("REVALIDATE_SECRET", "s3cret-value-long-enough");
  });
  afterEach(() => vi.unstubAllEnvs());

  test("with the secret, refreshes every page", async () => {
    const res = await call("Bearer s3cret-value-long-enough");
    expect(res.status).toBe(200);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  test("without the right secret, refuses and refreshes nothing", async () => {
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong")).status).toBe(401);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  test("when no secret is configured, the endpoint is off", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await call("Bearer ")).status).toBe(404);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
