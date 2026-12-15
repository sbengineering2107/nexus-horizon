"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_DAYS } from "@nh/db/auth";
import { authStore, SESSION_COOKIE } from "@/lib/admin/auth";

export async function redeem(form: FormData) {
  const token = String(form.get("token") ?? "");
  const store = authStore();
  const session = token && store ? await (await store).redeemLogin(token) : null;
  if (!session) redirect("/admin/login?expired=1");
  (await cookies()).set(SESSION_COOKIE, session.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
  redirect("/admin");
}
