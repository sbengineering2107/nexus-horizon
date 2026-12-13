"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { filterProjects, sortProjects, type Filterable, type Possession, type ProjectFilters, type SortKey } from "@/lib/projects/filter";
import { ProjectCard, type CardProject } from "./project-card";

export type BrowserProject = CardProject & Filterable & { developer: string; area: string };
type Option = { value: string; label: string };

const BUDGETS: Option[] = [
  { value: "5000000", label: "Up to ₹50 L" },
  { value: "7500000", label: "Up to ₹75 L" },
  { value: "10000000", label: "Up to ₹1 Cr" },
  { value: "15000000", label: "Up to ₹1.5 Cr" },
  { value: "20000000", label: "Up to ₹2 Cr" },
];
const POSSESSION: { value: Possession; label: string }[] = [
  { value: "ready", label: "Ready to move" },
  { value: "within-1y", label: "Within a year" },
  { value: "1-3y", label: "1 to 3 years" },
  { value: "3y-plus", label: "More than 3 years" },
];
const SORTS: { value: SortKey; label: string }[] = [
  { value: "possession", label: "Earliest possession" },
  { value: "price", label: "Lowest price" },
  { value: "rate", label: "Lowest ₹/sq ft carpet" },
  { value: "delay", label: "Least delay" },
];
const KEYS = ["area", "bhk", "budget", "possession", "developer", "status", "hideSlipped", "sort"] as const;
const MAX_COMPARE = 3;

const selectClass =
  "mt-1.5 w-full rounded-md border border-mist-strong bg-white px-3 py-2 text-[0.95rem] text-basalt focus:border-navy focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy";

/** Listing filters live in the address (?area=baner&bhk=2), so a filtered list can be shared or linked to. */
export function ProjectsBrowser({ projects, areas, developers }: { projects: BrowserProject[]; areas: Option[]; developers: Option[] }) {
  const urlParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [compare, setCompare] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Filters apply at once from local state; the address is updated alongside so the view can be shared.
  const [query, setQuery] = useState(() => urlParams.toString());
  const params = useMemo(() => new URLSearchParams(query), [query]);

  const get = (k: (typeof KEYS)[number]) => params.get(k) ?? "";
  const filters: ProjectFilters = {
    area: get("area") || undefined,
    bhk: Number(get("bhk")) || undefined,
    budgetMax: Number(get("budget")) || undefined,
    possession: (get("possession") as Possession) || undefined,
    developer: get("developer") || undefined,
    status: (get("status") as ProjectFilters["status"]) || undefined,
    hideSlipped: get("hideSlipped") === "1",
  };
  const sort = (get("sort") as SortKey) || "possession";
  const shown = useMemo(() => sortProjects(filterProjects(projects, filters), sort), [projects, params]); // eslint-disable-line react-hooks/exhaustive-deps

  function apply(qs: string) {
    setQuery(qs);
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }
  function set(key: (typeof KEYS)[number], value: string) {
    const next = new URLSearchParams(query);
    if (value) next.set(key, value);
    else next.delete(key);
    apply(next.toString());
  }
  const toggleCompare = (slug: string) =>
    setCompare((c) => (c.includes(slug) ? c.filter((s) => s !== slug) : c.length < MAX_COMPARE ? [...c, slug] : c));
  const activeCount = KEYS.filter((k) => k !== "sort" && params.get(k)).length;
  const anyFilter = activeCount > 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      {/* On phones the filters fold behind a button so the projects come first. */}
      <button
        type="button"
        aria-expanded={filtersOpen}
        aria-controls="project-filters"
        onClick={() => setFiltersOpen((o) => !o)}
        className="inline-flex min-h-11 items-center justify-center rounded-md border border-navy px-5 font-semibold text-navy hover:bg-mist lg:hidden"
      >
        {filtersOpen ? "Hide filters" : `Filters${activeCount ? ` (${activeCount})` : ""}`}
      </button>
      <form
        id="project-filters"
        aria-label="Filter projects"
        className={`${filtersOpen ? "" : "hidden"} space-y-4 self-start rounded-xl border border-line bg-white p-5 lg:sticky lg:top-24 lg:block`}
        onSubmit={(e) => e.preventDefault()}
      >
        <Select id="f-area" label="Area" value={get("area")} onChange={(v) => set("area", v)} options={areas} any="All areas" />
        <Select
          id="f-bhk"
          label="Flat type"
          value={get("bhk")}
          onChange={(v) => set("bhk", v)}
          options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: `${n} BHK` }))}
          any="Any"
        />
        <Select id="f-budget" label="Budget" value={get("budget")} onChange={(v) => set("budget", v)} options={BUDGETS} any="Any budget" />
        <Select id="f-possession" label="Possession" value={get("possession")} onChange={(v) => set("possession", v)} options={POSSESSION} any="Any time" />
        <Select id="f-developer" label="Developer" value={get("developer")} onChange={(v) => set("developer", v)} options={developers} any="All developers" />
        <label className="flex items-start gap-2.5 text-[0.95rem] text-basalt">
          <input
            type="checkbox"
            checked={filters.hideSlipped}
            onChange={(e) => set("hideSlipped", e.target.checked ? "1" : "")}
            className="mt-1 h-4 w-4 accent-navy"
          />
          Hide projects whose MahaRERA date has moved
        </label>
        {anyFilter && (
          <button type="button" onClick={() => apply("")} className="text-[0.95rem] font-semibold text-navy underline-offset-4 hover:underline">
            Clear filters
          </button>
        )}
      </form>

      <div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p aria-live="polite" className="text-[0.95rem] text-slate">
            {shown.length} {shown.length === 1 ? "project" : "projects"}
          </p>
          <div className="w-56">
            <Select id="f-sort" label="Sort by" value={sort} onChange={(v) => set("sort", v === "possession" ? "" : v)} options={SORTS} />
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="mt-6 rounded-xl border border-line bg-white p-8 text-center">
            <h2 className="text-2xl">No projects match these filters</h2>
            <p className="mx-auto mt-2 max-w-md text-slate">
              Try a wider budget or another area, or tell us what you&apos;re looking for and an advisor will shortlist options for you.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => apply("")}
                className="inline-flex min-h-11 items-center rounded-md border border-navy px-5 font-semibold text-navy hover:bg-mist"
              >
                Clear filters
              </button>
              <Link href="/contact" className="inline-flex min-h-11 items-center rounded-md bg-navy px-5 font-semibold text-paper hover:bg-navy-deep">
                Ask an advisor
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
            {shown.map((p) => (
              <ProjectCard
                key={p.slug}
                p={p}
                compare={
                  <label className="flex items-center gap-2 text-sm text-slate">
                    <input
                      type="checkbox"
                      checked={compare.includes(p.slug)}
                      disabled={!compare.includes(p.slug) && compare.length >= MAX_COMPARE}
                      onChange={() => toggleCompare(p.slug)}
                      className="h-4 w-4 accent-navy"
                    />
                    Compare
                  </label>
                }
              />
            ))}
          </div>
        )}

        {compare.length > 0 && (
          <div role="region" aria-label="Compare selection" className="sticky bottom-4 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-4 shadow-sm">
            <p className="text-[0.95rem] text-basalt">
              {compare.length} of {MAX_COMPARE} selected
            </p>
            <Link
              href={`/projects/compare?p=${compare.join(",")}`}
              aria-disabled={compare.length < 2}
              className={`inline-flex min-h-11 items-center rounded-md px-5 font-semibold ${compare.length < 2 ? "pointer-events-none bg-mist text-slate" : "bg-navy text-paper hover:bg-navy-deep"}`}
            >
              Compare {compare.length < 2 ? "(pick at least 2)" : "projects"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function Select({ id, label, value, onChange, options, any }: { id: string; label: string; value: string; onChange: (v: string) => void; options: Option[]; any?: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-basalt">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        {any !== undefined && <option value="">{any}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
