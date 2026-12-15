import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthStore, type AuthStore, type SessionUser } from "@nh/db/auth";

export const SESSION_COOKIE = "nh_admin";

let store: Promise<AuthStore> | null = null;

/** The team sign-in store, or null when there is no database (the admin area is then off). */
export function authStore(): Promise<AuthStore> | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  store ??= createAuthStore(url);
  return store;
}

export async function currentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const s = authStore();
  if (!token || !s) return null;
  return (await (await s).getSession(token))?.user ?? null;
}

/** For every admin page and action: the signed-in member, or a redirect to sign in. */
export async function requireUser(role?: "owner"): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  if (role === "owner" && user.role !== "owner") redirect("/admin?denied=1");
  return user;
}

/** Sign-in links are shown on screen only in local/test builds, never on Vercel. */
export function showLinksOnScreen(): boolean {
  return process.env.ADMIN_DEV_LOGIN_LINKS === "1" && !process.env.VERCEL_ENV;
}
