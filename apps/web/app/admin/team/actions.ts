"use server";

import { revalidatePath } from "next/cache";
import { authStore, requireUser } from "@/lib/admin/auth";
import { requestOrigin } from "@/lib/admin/origin";

export type TeamState = { error?: string; link?: { email: string; url: string } } | undefined;

export async function addMember(_: TeamState, form: FormData): Promise<TeamState> {
  await requireUser("owner");
  const email = String(form.get("email") ?? "").trim();
  const name = String(form.get("name") ?? "").trim();
  const role = form.get("role") === "owner" ? "owner" : "editor";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email." };
  await (await authStore()!).addUser({ email, name, role });
  revalidatePath("/admin/team");
  return undefined;
}

/** A sign-in link valid for 24 hours, for the owner to send on WhatsApp. */
export async function makeLink(_: TeamState, form: FormData): Promise<TeamState> {
  await requireUser("owner");
  const email = String(form.get("email") ?? "");
  const link = await (await authStore()!).requestLogin(email, { ttlMinutes: 24 * 60 });
  if (!link) return { error: "That member is removed or not on the team." };
  return { link: { email, url: `${await requestOrigin()}/admin/auth?token=${encodeURIComponent(link.token)}` } };
}

export async function removeMember(form: FormData) {
  const me = await requireUser("owner");
  const email = String(form.get("email") ?? "");
  if (email === me.email) return;
  await (await authStore()!).disableUser(email);
  revalidatePath("/admin/team");
}
