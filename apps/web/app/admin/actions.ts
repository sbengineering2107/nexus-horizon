"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authStore, SESSION_COOKIE } from "@/lib/admin/auth";

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const store = authStore();
  if (token && store) await (await store).endSession(token);
  jar.delete(SESSION_COOKIE);
  redirect("/admin/login");
}
