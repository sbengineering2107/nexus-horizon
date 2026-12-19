"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";

export type FinderArea = { slug: string; name: string; zone: "west" | "east"; note: string };
type ZoneFilter = "all" | "west" | "east";

/** Search text normalised: trimmed, case-insensitive, hyphens treated as spaces. */
const norm = (s: string) => s.toLowerCase().replace(/-/g, " ").replace(/\s+/g, " ").trim();

const ZONE_NAME = { west: "West Pune", east: "East Pune" } as const;
const STATE_KEY = "nhAreaFinder";

/**
 * Pune area finder (redesign guide section 07). Every area is in the HTML before enhancement.
 * The search matches the area's name and its address form; the region buttons filter in place
 * and combine with the search. Result counts are announced politely after a short pause.
 * Filters are kept in history state, so going back restores them. Nothing typed here is sent
 * to analytics.
 */
export function AreaFinder({ areas }: { areas: FinderArea[] }) {
  const [query, setQuery] = useState("");
  const [zone, setZone] = useState<ZoneFilter>("all");
  const [announce, setAnnounce] = useState("");
  const inputId = useId();
  const restored = useRef(false);

  useEffect(() => {
    const saved = (window.history.state ?? {})[STATE_KEY] as { q?: string; zone?: ZoneFilter } | undefined;
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring filters from history on arrival
      setQuery(saved.q ?? "");
      setZone(saved.zone ?? "all");
    }
    restored.current = true;
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    window.history.replaceState({ ...(window.history.state ?? {}), [STATE_KEY]: { q: query, zone } }, "");
  }, [query, zone]);

  const q = norm(query);
  const matches = useMemo(
    () => areas.filter((a) => (zone === "all" || a.zone === zone) && (q === "" || norm(a.name).includes(q) || norm(a.slug).includes(q))),
    [areas, zone, q],
  );

  useEffect(() => {
    const t = setTimeout(() => setAnnounce(matches.length === 0 ? "No matching areas." : `${matches.length} ${matches.length === 1 ? "area" : "areas"} shown.`), 600);
    return () => clearTimeout(t);
  }, [matches.length]);

  const counts = { all: areas.length, west: areas.filter((a) => a.zone === "west").length, east: areas.filter((a) => a.zone === "east").length };
  const filtered = q !== "" || zone !== "all";
  const shown = new Set(matches.map((a) => a.slug));

  return (
    <div>
      <div className="max-w-[30rem]">
        <label htmlFor={inputId} className="font-semibold text-navy">
          Find a Pune area
        </label>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
          className="nh-field"
        />
      </div>
      <div role="group" aria-label="Filter by region" className="mt-4 flex flex-wrap gap-2">
        {(["all", "west", "east"] as const).map((z) => (
          <button key={z} type="button" aria-pressed={zone === z} onClick={() => setZone(z)} className="nh-chip">
            {z === "all" ? "All" : ZONE_NAME[z]} ({counts[z]})
          </button>
        ))}
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setZone("all");
            }}
            className="nh-link min-h-11 px-2 font-semibold"
          >
            Clear filters
          </button>
        )}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>

      {matches.length === 0 && (
        <div className="nh-notice mt-8">
          <p className="font-semibold text-navy">No matching areas. Try another spelling or clear the filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setZone("all");
            }}
            className="nh-btn nh-btn-secondary mt-3"
          >
            Clear filters
          </button>
        </div>
      )}

      {(["west", "east"] as const).map((z) => {
        const list = areas.filter((a) => a.zone === z);
        const visible = list.filter((a) => shown.has(a.slug)).length;
        return (
          <section key={z} aria-labelledby={`zone-${z}`} hidden={visible === 0} className="mt-10">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h2 id={`zone-${z}`} className="t-h2">
                {ZONE_NAME[z]}
              </h2>
              <p className="t-meta text-slate">{list.length} areas</p>
            </div>
            <ul data-zone={z} className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {list.map((a) => (
                <li key={a.slug} hidden={!shown.has(a.slug)} className="nh-card">
                  <h3 className="t-h3">
                    <Link href={`/pune/${a.slug}`} className="nh-card-link hover:underline hover:underline-offset-[3px]">
                      {a.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-[0.9375rem] text-slate">{a.note}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
