"use client";

import { useActionState, useState } from "react";
import type { ProjectInput } from "@nh/db/catalog";
import { MAHARERA_URL } from "@/lib/projects/format";
import { saveProject, type SaveState } from "./actions";

/* The draft is the import format itself, so the form, the import file and the database agree. */
type Draft = Partial<ProjectInput> & Record<string, unknown>;
type Opt = { value: string; label: string };

const box = "rounded-xl border border-line bg-white p-5";
const inputCls =
  "mt-1 w-full rounded-md border border-mist-strong bg-white px-3 py-2 text-basalt focus:border-navy focus:outline-none aria-[invalid=true]:border-red-600";

/* ───── small helpers ───── */

const toNum = (v: string): number | undefined => (v.trim() === "" ? undefined : Number(v));
const lakh = (rupees?: number) => (rupees === undefined ? "" : String(+(rupees / 1e5).toFixed(2)));
const fromLakh = (v: string) => (v.trim() === "" ? undefined : Math.round(Number(v) * 1e5));
const lines = (v?: string[]) => (v ?? []).join("\n");
const toLines = (v: string) =>
  v
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
const csv = (v?: string[]) => (v ?? []).join(", ");
const toCsv = (v: string) =>
  v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Remove empty values so optional groups (our take, commute…) are left out rather than half-filled. */
function prune<T>(v: T): T | undefined {
  if (Array.isArray(v)) {
    const a = v.map(prune).filter((x) => x !== undefined);
    return a as T;
  }
  if (v && typeof v === "object") {
    const o = Object.fromEntries(
      Object.entries(v)
        .map(([k, x]) => [k, prune(x)])
        .filter(([, x]) => x !== undefined && x !== ""),
    );
    return (Object.keys(o).length ? o : undefined) as T | undefined;
  }
  return v === "" || (typeof v === "number" && Number.isNaN(v)) ? undefined : v;
}

function Field({
  label,
  path,
  errors,
  hint,
  children,
}: {
  label: string;
  path: string;
  errors?: Record<string, string>;
  hint?: string;
  children: React.ReactNode;
}) {
  const err = errors?.[path];
  return (
    <label className="block text-sm font-semibold text-basalt">
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs font-normal text-slate">{hint}</span>}
      {err && (
        <span className="mt-1 block text-xs font-normal text-red-700" role="alert">
          {err}
        </span>
      )}
    </label>
  );
}

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <fieldset className={box}>
      <legend className="sr-only">{title}</legend>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl">{title}</h2>
        {aside}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Rows<T>({
  items,
  onChange,
  blank,
  render,
  addLabel,
}: {
  items: T[];
  onChange: (v: T[]) => void;
  blank: T;
  render: (item: T, set: (patch: Partial<T>) => void, n: number) => React.ReactNode;
  addLabel: string;
}) {
  return (
    <div className="space-y-3 sm:col-span-2">
      {items.map((it, n) => (
        <div key={n} className="rounded-lg border border-line bg-paper p-3">
          <div className="grid gap-3 sm:grid-cols-4">{render(it, (patch) => onChange(items.map((x, i) => (i === n ? { ...x, ...patch } : x))), n)}</div>
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== n))} className="mt-2 text-xs text-red-700 hover:underline">
            Remove
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, blank])} className="rounded-md border border-navy px-3 py-1.5 text-sm font-semibold text-navy">
        {addLabel}
      </button>
    </div>
  );
}

/* ───── the editor ───── */

export function ProjectEditor({ initial, isNew, developers, areas }: { initial: Draft; isNew: boolean; developers: Opt[]; areas: Opt[] }) {
  const [d, setD] = useState<Draft>(initial);
  const [state, action, pending] = useActionState<SaveState, FormData>(saveProject, undefined);
  const e = state?.errors;
  const set = (patch: Draft) => setD((x) => ({ ...x, ...patch }));
  const rera = (d.rera ?? { numbers: [] }) as NonNullable<ProjectInput["rera"]>;
  const setRera = (patch: Partial<typeof rera>) => set({ rera: { ...rera, ...patch } });
  const prices = (d.prices ?? { rows: [] }) as ProjectInput["prices"];
  const setPrices = (patch: Partial<ProjectInput["prices"]>) => set({ prices: { ...prices, ...patch } });
  const take = (d.take ?? {}) as Partial<NonNullable<ProjectInput["take"]>>;
  const setTake = (patch: Partial<NonNullable<ProjectInput["take"]>>) => set({ take: { ...take, ...patch } as ProjectInput["take"] });
  const b = (d.building ?? {}) as Partial<NonNullable<ProjectInput["building"]>>;
  const setB = (patch: Partial<NonNullable<ProjectInput["building"]>>) => set({ building: { ...b, ...patch } as ProjectInput["building"] });
  const nearby = (d.nearby ?? { schools: [], hospitals: [] }) as ProjectInput["nearby"];
  const commute = (d.commute ?? { items: [] }) as Partial<NonNullable<ProjectInput["commute"]>>;
  const booking = (d.booking ?? { tokens: [] }) as Partial<NonNullable<ProjectInput["booking"]>>;
  const today = new Date().toISOString().slice(0, 10);

  const payload = () => {
    const out = prune({ ...d, updated: today }) as Draft;
    // Groups the form shows empty are optional; drop them unless something was filled in.
    if (out.commute && !(out.commute.items?.length)) delete out.commute;
    if (out.booking && !(out.booking.tokens?.length)) delete out.booking;
    return JSON.stringify({ rera: { numbers: [] }, highlights: [], towers: [], paymentPlan: [], conditions: [], amenities: [], banks: [], images: [], ...out });
  };

  const text = (path: string, value: string | undefined, onChange: (v: string) => void, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input value={value ?? ""} onChange={(ev) => onChange(ev.target.value)} aria-invalid={Boolean(e?.[path])} className={inputCls} {...props} />
  );
  const area = (path: string, value: string, onChange: (v: string) => void, rows = 3) => (
    <textarea value={value} onChange={(ev) => onChange(ev.target.value)} rows={rows} aria-invalid={Boolean(e?.[path])} className={inputCls} />
  );

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="payload" value={payload()} />
      <input type="hidden" name="isNew" value={isNew ? "1" : "0"} />

      {e && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800" role="alert">
          <p className="font-semibold">Not saved: please fix {Object.keys(e).length === 1 ? "this" : "these"}.</p>
          <ul className="mt-1 list-disc pl-5">
            {Object.entries(e).map(([k, v]) => (
              <li key={k}>
                {k && <span className="font-mono">{k}</span>} {v}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Section title="Basics">
        <Field label="Project name" path="name" errors={e}>
          {text("name", d.name, (v) => set({ name: v, ...(isNew ? { slug: slugify(v) } : {}) }))}
        </Field>
        <Field label="Web address" path="slug" errors={e} hint={`nexushorizonadvisors.com/projects/${d.slug ?? ""}`}>
          {text("slug", d.slug, (v) => set({ slug: slugify(v) }), { readOnly: !isNew })}
        </Field>
        <Field label="Developer" path="developer" errors={e}>
          <select value={d.developer ?? ""} onChange={(ev) => set({ developer: ev.target.value })} className={inputCls}>
            <option value="">Choose…</option>
            {developers.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Area" path="area" errors={e}>
          <select value={d.area ?? ""} onChange={(ev) => set({ area: ev.target.value })} className={inputCls}>
            <option value="">Choose…</option>
            {areas.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Address" path="address" errors={e}>
          {text("address", d.address, (v) => set({ address: v }))}
        </Field>
        <Field label="Status" path="status" errors={e} hint="Pre-launch: tokens/EOI open, MahaRERA number not received yet.">
          <select value={d.status ?? ""} onChange={(ev) => set({ status: ev.target.value as ProjectInput["status"] })} className={inputCls}>
            <option value="">Choose…</option>
            <option value="pre-launch">Pre-launch</option>
            <option value="new-launch">New launch</option>
            <option value="under-construction">Under construction</option>
            <option value="ready">Ready to move</option>
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Short summary (40–300 characters)" path="summary" errors={e} hint="Shown on cards and at the top of the page.">
            {area("summary", d.summary ?? "", (v) => set({ summary: v }), 2)}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Project background" path="background" errors={e} hint="Required to publish. The township or phase, what makes it different, in plain words.">
            {area("background", d.background ?? "", (v) => set({ background: v }), 5)}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Highlights (one per line, up to 8)" path="highlights" errors={e}>
            {area("highlights", lines(d.highlights), (v) => set({ highlights: toLines(v) }), 4)}
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-basalt">
          <input type="checkbox" checked={Boolean(d.partner)} onChange={(ev) => set({ partner: ev.target.checked })} /> We are this developer&apos;s channel partner
          (shown on the page)
        </label>
      </Section>

      <Section title="Towers and phases">
        <Rows
          items={(d.towers ?? []) as ProjectInput["towers"]}
          onChange={(towers) => set({ towers })}
          blank={{ name: "", status: "available" }}
          addLabel="Add tower or phase"
          render={(t, setT, n) => (
            <>
              <Field label="Name" path={`towers.${n}.name`} errors={e}>
                {text(`towers.${n}.name`, t.name, (v) => setT({ name: v }))}
              </Field>
              <Field label="MahaRERA no." path={`towers.${n}.reraNumber`} errors={e}>
                {text(`towers.${n}.reraNumber`, t.reraNumber, (v) => setT({ reraNumber: v || undefined }))}
              </Field>
              <Field label="Possession" path={`towers.${n}.possession`} errors={e}>
                {text(`towers.${n}.possession`, t.possession, (v) => setT({ possession: v || undefined }), { type: "month" })}
              </Field>
              <Field label="Status" path={`towers.${n}.status`} errors={e}>
                <select value={t.status} onChange={(ev) => setT({ status: ev.target.value as typeof t.status })} className={inputCls}>
                  <option value="available">Available</option>
                  <option value="sold-out">Sold out</option>
                  <option value="pre-launch">Pre-launch</option>
                </select>
              </Field>
              <div className="sm:col-span-4">
                <Field label="Note (optional)" path={`towers.${n}.note`} errors={e}>
                  {text(`towers.${n}.note`, t.note, (v) => setT({ note: v || undefined }))}
                </Field>
              </div>
            </>
          )}
        />
      </Section>

      <Section
        title="MahaRERA"
        aside={
          <a href={MAHARERA_URL} target="_blank" rel="noopener" className="text-sm font-semibold text-navy underline-offset-4 hover:underline">
            Open MahaRERA search
          </a>
        }
      >
        <div className="sm:col-span-2">
          <Field label="Registration numbers (comma separated)" path="rera.numbers" errors={e} hint="Required to publish, unless the project is pre-launch.">
            {text("rera.numbers", csv(rera.numbers), (v) => setRera({ numbers: toCsv(v) }))}
          </Field>
        </div>
        <Field label="Registered on" path="rera.registeredOn" errors={e}>
          {text("rera.registeredOn", rera.registeredOn, (v) => setRera({ registeredOn: v || undefined }), { type: "date" })}
        </Field>
        <Field label="Checked on MahaRERA on" path="rera.checkedOn" errors={e} hint="The day you read these figures on MahaRERA. A new date keeps the old check as history.">
          {text("rera.checkedOn", rera.checkedOn, (v) => setRera({ checkedOn: v || undefined }), { type: "date" })}
        </Field>
        <Field label="Original completion date" path="rera.originalCompletion" errors={e}>
          {text("rera.originalCompletion", rera.originalCompletion, (v) => setRera({ originalCompletion: v || undefined }), { type: "month" })}
        </Field>
        <Field label="Current completion date" path="rera.currentCompletion" errors={e}>
          {text("rera.currentCompletion", rera.currentCompletion, (v) => setRera({ currentCompletion: v || undefined }), { type: "month" })}
        </Field>
        <Field label="Extensions" path="rera.extensions" errors={e}>
          {text("rera.extensions", rera.extensions?.toString(), (v) => setRera({ extensions: toNum(v) }), { inputMode: "numeric" })}
        </Field>
        <Field label="Complaints" path="rera.complaints" errors={e}>
          {text("rera.complaints", rera.complaints?.toString(), (v) => setRera({ complaints: toNum(v) }), { inputMode: "numeric" })}
        </Field>
        <Field label="Total flats" path="rera.unitsTotal" errors={e}>
          {text("rera.unitsTotal", rera.unitsTotal?.toString(), (v) => setRera({ unitsTotal: toNum(v) }), { inputMode: "numeric" })}
        </Field>
        <Field label="Flats booked" path="rera.unitsBooked" errors={e}>
          {text("rera.unitsBooked", rera.unitsBooked?.toString(), (v) => setRera({ unitsBooked: toNum(v) }), { inputMode: "numeric" })}
        </Field>
        <Field label="Construction progress %" path="rera.progressPct" errors={e}>
          {text("rera.progressPct", rera.progressPct?.toString(), (v) => setRera({ progressPct: toNum(v) }), { inputMode: "decimal" })}
        </Field>
        <Field label="Litigation declared" path="rera.litigation" errors={e}>
          <select
            value={rera.litigation === undefined ? "" : rera.litigation ? "yes" : "no"}
            onChange={(ev) => setRera({ litigation: ev.target.value === "" ? undefined : ev.target.value === "yes" })}
            className={inputCls}
          >
            <option value="">Not checked</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </Field>
        {e?.rera && <p className="text-sm text-red-700 sm:col-span-2">{e.rera}</p>}
      </Section>

      <Section title="Prices">
        <Field label="Price list date" path="prices.asOf" errors={e}>
          {text("prices.asOf", prices.asOf, (v) => setPrices({ asOf: v }), { type: "date" })}
        </Field>
        <Field label="Source" path="prices.source" errors={e} hint="e.g. Developer price sheet">
          {text("prices.source", prices.source, (v) => setPrices({ source: v }))}
        </Field>
        <Field label="How firm are the prices?" path="prices.priceType" errors={e}>
          <select value={prices.priceType ?? "exact"} onChange={(ev) => setPrices({ priceType: ev.target.value as ProjectInput["prices"]["priceType"] })} className={inputCls}>
            <option value="exact">Exact price sheet</option>
            <option value="onwards">Starting prices (&ldquo;onwards&rdquo;)</option>
            <option value="launch">Launch prices, may change</option>
            <option value="negotiable">Negotiable</option>
          </select>
        </Field>
        <p className="self-end text-xs text-slate">
          Use the MahaRERA carpet area, not the &quot;usable&quot; or balcony-inclusive figure from sales messages.
        </p>
        <Rows
          items={prices.rows ?? []}
          onChange={(rows) => setPrices({ rows })}
          blank={{ label: "", bhk: 2, carpetSqft: 0, price: 0, soldOut: false }}
          addLabel="Add flat type"
          render={(r, setR, n) => (
            <>
              <Field label="Name" path={`prices.rows.${n}.label`} errors={e} hint="e.g. 3 BHK">
                {text(`prices.rows.${n}.label`, r.label, (v) => setR({ label: v }))}
              </Field>
              <Field label="BHK" path={`prices.rows.${n}.bhk`} errors={e}>
                {text(`prices.rows.${n}.bhk`, r.bhk?.toString(), (v) => setR({ bhk: Number(v) }), { inputMode: "decimal" })}
              </Field>
              <Field label="Tower (optional)" path={`prices.rows.${n}.tower`} errors={e}>
                {text(`prices.rows.${n}.tower`, r.tower, (v) => setR({ tower: v || undefined }))}
              </Field>
              <label className="flex items-end gap-2 pb-2 text-sm text-basalt">
                <input type="checkbox" checked={Boolean(r.soldOut)} onChange={(ev) => setR({ soldOut: ev.target.checked })} /> Sold out
              </label>
              <Field label="Carpet sq ft" path={`prices.rows.${n}.carpetSqft`} errors={e}>
                {text(`prices.rows.${n}.carpetSqft`, r.carpetSqft ? String(r.carpetSqft) : "", (v) => setR({ carpetSqft: Number(v) }), { inputMode: "numeric" })}
              </Field>
              <Field label="Carpet up to (optional)" path={`prices.rows.${n}.carpetSqftMax`} errors={e}>
                {text(`prices.rows.${n}.carpetSqftMax`, r.carpetSqftMax?.toString(), (v) => setR({ carpetSqftMax: toNum(v) }), { inputMode: "numeric" })}
              </Field>
              <Field label="Price, ₹ lakh" path={`prices.rows.${n}.price`} errors={e}>
                {text(`prices.rows.${n}.price`, r.price ? lakh(r.price) : "", (v) => setR({ price: fromLakh(v) ?? 0 }), { inputMode: "decimal" })}
              </Field>
              <Field label="Up to, ₹ lakh (optional)" path={`prices.rows.${n}.priceMax`} errors={e}>
                {text(`prices.rows.${n}.priceMax`, lakh(r.priceMax), (v) => setR({ priceMax: fromLakh(v) }), { inputMode: "decimal" })}
              </Field>
            </>
          )}
        />
        <Field label="Parking, ₹ lakh" path="prices.parking" errors={e}>
          {text("prices.parking", lakh(prices.parking || undefined), (v) => setPrices({ parking: fromLakh(v) ?? 0 }), { inputMode: "decimal" })}
        </Field>
        <Field label="Other charges, ₹" path="prices.otherCharges" errors={e}>
          {text("prices.otherCharges", prices.otherCharges ? String(prices.otherCharges) : "", (v) => setPrices({ otherCharges: toNum(v) ?? 0 }), { inputMode: "numeric" })}
        </Field>
        <Field label="Maintenance deposit, ₹" path="prices.maintenanceDeposit" errors={e}>
          {text("prices.maintenanceDeposit", prices.maintenanceDeposit ? String(prices.maintenanceDeposit) : "", (v) => setPrices({ maintenanceDeposit: toNum(v) ?? 0 }), {
            inputMode: "numeric",
          })}
        </Field>
        <Field label="Maintenance a month, ₹" path="prices.maintenancePerMonth" errors={e}>
          {text("prices.maintenancePerMonth", prices.maintenancePerMonth?.toString(), (v) => setPrices({ maintenancePerMonth: toNum(v) }), { inputMode: "numeric" })}
        </Field>
      </Section>

      <Section title="Booking, payment plan and conditions">
        <Rows
          items={booking.tokens ?? []}
          onChange={(tokens) => set({ booking: { ...booking, tokens } as ProjectInput["booking"] })}
          blank={{ label: "", amount: 0 }}
          addLabel="Add token amount"
          render={(t, setT, n) => (
            <>
              <Field label="Token name" path={`booking.tokens.${n}.label`} errors={e} hint="e.g. Gold token">
                {text(`booking.tokens.${n}.label`, t.label, (v) => setT({ label: v }))}
              </Field>
              <Field label="Amount, ₹" path={`booking.tokens.${n}.amount`} errors={e}>
                {text(`booking.tokens.${n}.amount`, t.amount ? String(t.amount) : "", (v) => setT({ amount: Number(v) }), { inputMode: "numeric" })}
              </Field>
            </>
          )}
        />
        <div className="sm:col-span-2">
          <Field label="Payment plan (one stage per line: stage | %)" path="paymentPlan" errors={e} hint="e.g. At booking | 10. The stages should add up to 100%.">
            {area(
              "paymentPlan",
              (d.paymentPlan ?? []).map((x) => `${x.stage} | ${x.pct}`).join("\n"),
              (v) =>
                set({
                  paymentPlan: toLines(v).map((l) => {
                    const [stage = "", pct = ""] = l.split("|").map((s) => s.trim());
                    return { stage, pct: Number(pct) };
                  }),
                }),
              5,
            )}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Charges and conditions (one per line)" path="conditions" errors={e}>
            {area("conditions", lines(d.conditions), (v) => set({ conditions: toLines(v) }), 4)}
          </Field>
        </div>
      </Section>

      <Section title="Project facts and amenities">
        <Field label="Towers" path="building.towers" errors={e}>
          {text("building.towers", b.towers?.toString(), (v) => setB({ towers: toNum(v) as number }), { inputMode: "numeric" })}
        </Field>
        <Field label="Land, acres" path="building.landAcres" errors={e}>
          {text("building.landAcres", b.landAcres?.toString(), (v) => setB({ landAcres: toNum(v) }), { inputMode: "decimal" })}
        </Field>
        <Field label="Floors" path="building.floors" errors={e} hint="e.g. G + 22">
          {text("building.floors", b.floors, (v) => setB({ floors: v || undefined }))}
        </Field>
        <Field label="Total flats" path="building.units" errors={e}>
          {text("building.units", b.units?.toString(), (v) => setB({ units: toNum(v) }), { inputMode: "numeric" })}
        </Field>
        <Field label="Flats per floor" path="building.flatsPerFloor" errors={e}>
          {text("building.flatsPerFloor", b.flatsPerFloor?.toString(), (v) => setB({ flatsPerFloor: toNum(v) }), { inputMode: "numeric" })}
        </Field>
        <Field label="Lifts per tower" path="building.liftsPerTower" errors={e}>
          {text("building.liftsPerTower", b.liftsPerTower?.toString(), (v) => setB({ liftsPerTower: toNum(v) }), { inputMode: "numeric" })}
        </Field>
        <Field label="Open space % (developer's figure)" path="building.openSpacePct" errors={e}>
          {text("building.openSpacePct", b.openSpacePct?.toString(), (v) => setB({ openSpacePct: toNum(v) }), { inputMode: "decimal" })}
        </Field>
        <div className="sm:col-span-2">
          <Field label="Amenities (one group per line: Group: item, item, item)" path="amenities" errors={e}>
            {area(
              "amenities",
              (d.amenities ?? []).map((g) => `${g.group}: ${g.items.join(", ")}`).join("\n"),
              (v) =>
                set({
                  amenities: toLines(v).map((l) => {
                    const i = l.indexOf(":");
                    return i < 0 ? { group: "Amenities", items: toCsv(l) } : { group: l.slice(0, i).trim(), items: toCsv(l.slice(i + 1)) };
                  }),
                }),
              5,
            )}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Home loans approved by (comma separated)" path="banks" errors={e}>
            {text("banks", csv(d.banks), (v) => set({ banks: toCsv(v) }))}
          </Field>
        </div>
      </Section>

      <Section title="Location">
        <Field label="Nearest metro" path="nearby.metro" errors={e}>
          {text("nearby.metro", nearby.metro, (v) => set({ nearby: { ...nearby, metro: v || undefined } }))}
        </Field>
        <Field label="Drive times recorded on" path="commute.recordedOn" errors={e} hint="Weekday, 9 am, from the site.">
          {text("commute.recordedOn", commute.recordedOn, (v) => set({ commute: { ...commute, recordedOn: v } as ProjectInput["commute"] }), { type: "date" })}
        </Field>
        <Field label="Schools nearby (comma separated)" path="nearby.schools" errors={e}>
          {text("nearby.schools", csv(nearby.schools), (v) => set({ nearby: { ...nearby, schools: toCsv(v) } }))}
        </Field>
        <Field label="Hospitals nearby (comma separated)" path="nearby.hospitals" errors={e}>
          {text("nearby.hospitals", csv(nearby.hospitals), (v) => set({ nearby: { ...nearby, hospitals: toCsv(v) } }))}
        </Field>
        <Rows
          items={commute.items ?? []}
          onChange={(items) => set({ commute: { ...commute, items } as ProjectInput["commute"] })}
          blank={{ to: "", minutes: 0, mode: "car" }}
          addLabel="Add commute time"
          render={(c, setC, n) => (
            <>
              <Field label="To" path={`commute.items.${n}.to`} errors={e}>
                {text(`commute.items.${n}.to`, c.to, (v) => setC({ to: v }))}
              </Field>
              <Field label="Minutes" path={`commute.items.${n}.minutes`} errors={e}>
                {text(`commute.items.${n}.minutes`, c.minutes ? String(c.minutes) : "", (v) => setC({ minutes: Number(v) }), { inputMode: "numeric" })}
              </Field>
              <Field label="By" path={`commute.items.${n}.mode`} errors={e}>
                <select value={c.mode} onChange={(ev) => setC({ mode: ev.target.value as "car" | "metro" })} className={inputCls}>
                  <option value="car">Car</option>
                  <option value="metro">Metro</option>
                </select>
              </Field>
            </>
          )}
        />
      </Section>

      <Section title="Our take (recommended)">
        <div className="sm:col-span-2">
          <Field label="Strengths (one per line, up to 4)" path="take.strengths" errors={e}>
            {area("take.strengths", lines(take.strengths), (v) => setTake({ strengths: toLines(v) }), 3)}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Things to watch (one per line, up to 4)" path="take.watch" errors={e}>
            {area("take.watch", lines(take.watch), (v) => setTake({ watch: toLines(v) }), 3)}
          </Field>
        </div>
        <Field label="Best for" path="take.bestFor" errors={e}>
          {text("take.bestFor", take.bestFor, (v) => setTake({ bestFor: v }))}
        </Field>
        <Field label="Not for" path="take.notFor" errors={e}>
          {text("take.notFor", take.notFor, (v) => setTake({ notFor: v }))}
        </Field>
        <Field label="Delay risk" path="take.delayRisk" errors={e}>
          <select value={take.delayRisk ?? ""} onChange={(ev) => setTake({ delayRisk: (ev.target.value || undefined) as "low" | "medium" | "high" })} className={inputCls}>
            <option value="">Choose…</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </Field>
        <Field label="Why that delay risk" path="take.delayRiskNote" errors={e}>
          {text("take.delayRiskNote", take.delayRiskNote, (v) => setTake({ delayRiskNote: v }))}
        </Field>
        <Field label="Written by" path="take.by" errors={e} hint="e.g. Nexus Horizon team">
          {text("take.by", take.by, (v) => setTake({ by: v }))}
        </Field>
        <Field label="Reviewed on" path="take.reviewedOn" errors={e}>
          {text("take.reviewedOn", take.reviewedOn, (v) => setTake({ reviewedOn: v }), { type: "date" })}
        </Field>
        <Field label="Site visit on" path="siteVisitOn" errors={e}>
          {text("siteVisitOn", d.siteVisitOn, (v) => set({ siteVisitOn: v || undefined }), { type: "date" })}
        </Field>
        <Field label="Brochure link (optional)" path="brochure" errors={e}>
          {text("brochure", d.brochure, (v) => set({ brochure: v || undefined }), { type: "url" })}
        </Field>
      </Section>

      <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-4 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
        <button type="submit" disabled={pending} className="rounded-md bg-navy px-5 py-2.5 font-semibold text-white disabled:opacity-60">
          {pending ? "Saving…" : isNew ? "Create draft" : "Save changes"}
        </button>
        <p className="text-sm text-slate" aria-live="polite">
          {state?.note ?? (state?.ok ? "Saved." : "Nothing goes live until the owner publishes.")}
        </p>
      </div>
    </form>
  );
}
