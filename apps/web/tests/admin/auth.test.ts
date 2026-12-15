import { beforeAll, describe, expect, test } from "vitest";
import { createAuthStore, type AuthStore } from "@nh/db/auth";
import { migrateDb } from "@nh/db/migrate";

const url = "pglite:memory";
let auth: AuthStore;
const T0 = new Date("2026-12-15T10:00:00Z");
const later = (min: number) => new Date(T0.getTime() + min * 60_000);

beforeAll(async () => {
  await migrateDb(url);
  auth = await createAuthStore(url);
}, 60_000);

describe("sign-in links", () => {
  test("the owner email can sign in before any user exists, and becomes the owner", async () => {
    const link = await auth.requestLogin("Owner@Example.com ", { ownerEmail: "owner@example.com", now: T0 });
    expect(link).not.toBeNull();
    const session = await auth.redeemLogin(link!.token, { now: later(5) });
    expect(session?.user).toMatchObject({ email: "owner@example.com", role: "owner" });
    expect((await auth.getSession(session!.sessionToken, { now: later(6) }))?.user.email).toBe("owner@example.com");
  });

  test("a stranger gets no link, and nothing tells them whether the email exists", async () => {
    expect(await auth.requestLogin("stranger@example.com", { ownerEmail: "owner@example.com", now: T0 })).toBeNull();
  });

  test("a link works once and expires after 15 minutes", async () => {
    const a = await auth.requestLogin("owner@example.com", { ownerEmail: "owner@example.com", now: T0 });
    expect(await auth.redeemLogin(a!.token, { now: later(16) })).toBeNull();
    const b = await auth.requestLogin("owner@example.com", { ownerEmail: "owner@example.com", now: T0 });
    expect(await auth.redeemLogin(b!.token, { now: later(1) })).not.toBeNull();
    expect(await auth.redeemLogin(b!.token, { now: later(2) })).toBeNull();
  });

  test("a link the owner shares on WhatsApp can last longer (24 hours)", async () => {
    const a = await auth.requestLogin("owner@example.com", { now: T0, ttlMinutes: 24 * 60 });
    expect(await auth.redeemLogin(a!.token, { now: later(23 * 60) })).not.toBeNull();
  });

  test("tokens are not stored in the clear", async () => {
    const a = await auth.requestLogin("owner@example.com", { ownerEmail: "owner@example.com", now: T0 });
    expect(await auth.debugTokenStored(a!.token)).toBe(false);
  });
});

describe("team", () => {
  test("the owner adds an editor, who can then sign in; a removed member cannot", async () => {
    await auth.addUser({ email: "editor@example.com", name: "Riya", role: "editor" });
    const link = await auth.requestLogin("editor@example.com", { ownerEmail: "owner@example.com", now: T0 });
    const s = await auth.redeemLogin(link!.token, { now: later(1) });
    expect(s?.user).toMatchObject({ email: "editor@example.com", role: "editor", name: "Riya" });
    await auth.disableUser("editor@example.com");
    expect(await auth.getSession(s!.sessionToken, { now: later(2) })).toBeNull();
    expect(await auth.requestLogin("editor@example.com", { ownerEmail: "owner@example.com", now: T0 })).toBeNull();
  });

  test("sessions last 30 days and can be ended", async () => {
    const link = await auth.requestLogin("owner@example.com", { ownerEmail: "owner@example.com", now: T0 });
    const s = await auth.redeemLogin(link!.token, { now: T0 });
    expect(await auth.getSession(s!.sessionToken, { now: later(60 * 24 * 29) })).not.toBeNull();
    expect(await auth.getSession(s!.sessionToken, { now: later(60 * 24 * 31) })).toBeNull();
    await auth.endSession(s!.sessionToken);
    expect(await auth.getSession(s!.sessionToken, { now: later(1) })).toBeNull();
  });
});
