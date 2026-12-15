"use server";

import { revalidatePath } from "next/cache";
import { developerInput } from "@nh/db/catalog";
import { requireUser } from "@/lib/admin/auth";
import { adminCatalog } from "@/lib/admin/catalog";

export type DevState = { ok?: boolean; errors?: Record<string, string> } | undefined;

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
const opt = (v: FormDataEntryValue | null) => (String(v ?? "").trim() === "" ? undefined : String(v).trim());
const optNum = (v: FormDataEntryValue | null) => (opt(v) === undefined ? undefined : Number(v));

export async function saveDeveloper(_: DevState, form: FormData): Promise<DevState> {
  await requireUser();
  const completed = optNum(form.get("puneCompleted"));
  const ongoing = optNum(form.get("puneOngoing"));
  const raw = {
    slug: String(form.get("slug") ?? ""),
    name: String(form.get("name") ?? "").trim(),
    founded: optNum(form.get("founded")),
    website: opt(form.get("website")),
    about: String(form.get("about") ?? "").trim(),
    promoterNames: lines(form.get("promoterNames")),
    pune: completed !== undefined && ongoing !== undefined ? { completed, ongoing } : undefined,
    deliveries: lines(form.get("deliveries")).map((l) => {
      const [project = "", promised = "", delivered = ""] = l.split("|").map((s) => s.trim());
      return { project, promised, ...(delivered ? { delivered } : {}) };
    }),
    ourView: opt(form.get("ourView")),
    updated: new Date().toISOString().slice(0, 10),
  };
  const parsed = developerInput.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[i.path.join(".")] ??= i.message;
    return { errors };
  }
  await (await adminCatalog()).upsertDeveloper(parsed.data);
  revalidatePath("/admin/developers");
  revalidatePath("/", "layout");
  return { ok: true };
}
