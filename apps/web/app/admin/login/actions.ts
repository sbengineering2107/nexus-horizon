"use server";

import { authStore, showLinksOnScreen } from "@/lib/admin/auth";
import { sendLoginLink } from "@/lib/admin/mail";
import { requestOrigin } from "@/lib/admin/origin";

export type LoginState = { sent?: boolean; error?: string; devLink?: string } | undefined;

export async function requestLoginLink(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter your email address." };
  const store = authStore();
  if (!store) return { error: "The team area isn't connected to the database here." };
  const link = await (await store).requestLogin(email, { ownerEmail: process.env.ADMIN_OWNER_EMAIL });
  // Same reply whether or not the email is on the team, so the form can't be used to find members.
  if (link) {
    const url = `${await requestOrigin()}/admin/auth?token=${encodeURIComponent(link.token)}`;
    if (showLinksOnScreen()) return { sent: true, devLink: url };
    await sendLoginLink(link.email, url);
  }
  return { sent: true };
}
