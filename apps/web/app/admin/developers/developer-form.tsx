"use client";

import { useActionState, useState } from "react";
import type { DeveloperInput } from "@nh/db/catalog";
import { saveDeveloper, type DevState } from "./actions";

const inputCls = "mt-1 w-full rounded-md border border-mist-strong bg-white px-3 py-2 text-basalt focus:border-navy focus:outline-none";
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function DeveloperForm({ initial }: { initial?: DeveloperInput }) {
  const [state, action, pending] = useActionState<DevState, FormData>(saveDeveloper, undefined);
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const e = state?.errors;
  const err = (k: string) => e?.[k] && <span className="mt-1 block text-xs font-normal text-red-700">{e[k]}</span>;
  return (
    <form action={action} className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      <label className="text-sm font-semibold text-basalt">
        Name
        <input name="name" defaultValue={initial?.name} required className={inputCls} onChange={(ev) => !initial && setSlug(slugify(ev.target.value))} />
        {err("name")}
      </label>
      <label className="text-sm font-semibold text-basalt">
        Web address
        <input name="slug" value={slug} readOnly={Boolean(initial)} onChange={(ev) => setSlug(slugify(ev.target.value))} className={inputCls} />
        {err("slug")}
      </label>
      <label className="text-sm font-semibold text-basalt sm:col-span-2">
        About (40–600 characters)
        <textarea name="about" defaultValue={initial?.about} rows={3} className={inputCls} />
        {err("about")}
      </label>
      <label className="text-sm font-semibold text-basalt">
        Founded (year)
        <input name="founded" defaultValue={initial?.founded} inputMode="numeric" className={inputCls} />
        {err("founded")}
      </label>
      <label className="text-sm font-semibold text-basalt">
        Website
        <input name="website" type="url" defaultValue={initial?.website} className={inputCls} />
        {err("website")}
      </label>
      <label className="text-sm font-semibold text-basalt">
        Pune projects completed
        <input name="puneCompleted" defaultValue={initial?.pune?.completed} inputMode="numeric" className={inputCls} />
      </label>
      <label className="text-sm font-semibold text-basalt">
        Pune projects ongoing
        <input name="puneOngoing" defaultValue={initial?.pune?.ongoing} inputMode="numeric" className={inputCls} />
      </label>
      <label className="text-sm font-semibold text-basalt sm:col-span-2">
        Past projects from MahaRERA (one per line: project | promised YYYY-MM | completed YYYY-MM)
        <textarea
          name="deliveries"
          rows={3}
          defaultValue={initial?.deliveries.map((x) => [x.project, x.promised, x.delivered ?? ""].join(" | ")).join("\n")}
          className={inputCls}
        />
        {Object.entries(e ?? {})
          .filter(([k]) => k.startsWith("deliveries"))
          .map(([k, v]) => (
            <span key={k} className="mt-1 block text-xs font-normal text-red-700">
              Line {Number(k.split(".")[1]) + 1}: {v}
            </span>
          ))}
      </label>
      <label className="text-sm font-semibold text-basalt sm:col-span-2">
        Promoters / directors (one per line)
        <textarea name="promoterNames" rows={2} defaultValue={initial?.promoterNames.join("\n")} className={inputCls} />
      </label>
      <label className="text-sm font-semibold text-basalt sm:col-span-2">
        Our view (optional)
        <textarea name="ourView" rows={2} defaultValue={initial?.ourView} className={inputCls} />
        {err("ourView")}
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-md bg-navy px-4 py-2 font-semibold text-white">
          {initial ? "Save developer" : "Add developer"}
        </button>
        {state?.ok && <span className="text-sm text-emerald-800">Saved.</span>}
      </div>
    </form>
  );
}
