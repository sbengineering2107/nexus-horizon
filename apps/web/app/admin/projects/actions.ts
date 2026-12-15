"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { projectInput } from "@nh/db/catalog";
import { publishCheck } from "@nh/db/import";
import { requireUser } from "@/lib/admin/auth";
import { adminCatalog } from "@/lib/admin/catalog";

export type SaveState = { ok?: boolean; errors?: Record<string, string>; note?: string } | undefined;

/** Save the editor's form. Validates everything; nothing is written unless the whole project is valid. */
export async function saveProject(_: SaveState, form: FormData): Promise<SaveState> {
  await requireUser();
  const isNew = form.get("isNew") === "1";
  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("payload") ?? ""));
  } catch {
    return { errors: { "": "The form could not be read. Reload and try again." } };
  }
  const parsed = projectInput.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[i.path.join(".")] ??= i.message;
    return { errors };
  }
  const store = await adminCatalog();
  const existing = (await store.listProjects()).find((p) => p.slug === parsed.data.slug);
  if (isNew && existing) return { errors: { slug: "A project with this web address already exists." } };
  const developers = await store.listDevelopers();
  if (!developers.some((d) => d.slug === parsed.data.developer)) return { errors: { developer: "Choose a developer (add it on the Developers page first)." } };

  // Publishing is a separate owner step: keep the current state, and take a live project down if
  // this edit leaves something required missing.
  const wasLive = existing?.published ?? false;
  const check = publishCheck(parsed.data);
  const published = wasLive && check.canPublish;
  await store.upsertProject({ ...parsed.data, published });
  if (wasLive) revalidatePath("/", "layout");
  if (isNew) redirect(`/admin/projects/${parsed.data.slug}?saved=1`);
  revalidatePath(`/admin/projects/${parsed.data.slug}`);
  return { ok: true, note: wasLive && !published ? "Saved. The project was taken off the live site because something required is now missing." : "Saved." };
}

export async function markReady(form: FormData) {
  await requireUser();
  const slug = String(form.get("slug"));
  await (await adminCatalog()).setReviewStatus(slug, form.get("ready") === "1" ? "ready" : "draft");
  revalidatePath(`/admin/projects/${slug}`);
  revalidatePath("/admin");
}

export async function setLive(form: FormData) {
  await requireUser("owner");
  const slug = String(form.get("slug"));
  const live = form.get("live") === "1";
  const store = await adminCatalog();
  if (live) {
    const p = (await store.listProjects()).find((x) => x.slug === slug);
    if (!p || !publishCheck(p).canPublish) redirect(`/admin/projects/${slug}?blocked=1`);
  }
  await store.setPublished(slug, live);
  revalidatePath("/", "layout");
}

/**
 * Owner: load the projects prepared in the repository's import file (packages/db/data/catalog.json)
 * into the database as drafts, so they can be reviewed and published here. Re-running updates them;
 * a project that is already live stays live only if it still passes the publish check.
 */
export async function loadPreparedProjects() {
  await requireUser("owner");
  const { default: file } = await import("@nh/db/data");
  const { parseCatalogFile } = await import("@nh/db/catalog");
  const parsed = parseCatalogFile(file);
  const store = await adminCatalog();
  const live = new Set((await store.listProjects()).filter((p) => p.published).map((p) => p.slug));
  for (const d of parsed.developers) await store.upsertDeveloper(d);
  for (const p of parsed.projects) await store.upsertProject({ ...p, published: live.has(p.slug) && publishCheck(p).canPublish });
  revalidatePath("/", "layout");
  redirect("/admin?loaded=1");
}
