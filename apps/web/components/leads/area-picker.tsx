"use client";

import { useId, useRef, useState } from "react";
import { HelpMeChoose } from "@/components/leads/help-me-choose";
import { MAX_AREAS, STARTER_AREAS, nearbyAreas, searchAreas, type AreaOption } from "@/lib/leads/areas";

/**
 * Preferred areas: tap up to five. A few areas show first and a search covers the rest, so the form
 * stays short; neighbours are offered only once something is picked. Sent as one hidden `area` field.
 */
export function AreaPicker({ areas, error }: { areas: AreaOption[]; error?: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const id = useId();
  const chips = useRef<HTMLDivElement>(null);

  const full = picked.length >= MAX_AREAS;
  const starters = STARTER_AREAS.filter((n) => areas.some((a) => a.name === n));
  const shown = [...starters, ...picked.filter((n) => !starters.includes(n))];
  const found = searchAreas(query, areas);
  const nearby = full ? [] : nearbyAreas(picked, areas, shown);

  const toggle = (name: string) =>
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : p.length < MAX_AREAS ? [...p, name] : p));

  /** Search results and neighbours disappear once tapped, so focus moves to the area's own button. */
  const add = (name: string) => {
    if (!picked.includes(name)) toggle(name);
    setQuery("");
    requestAnimationFrame(() => {
      const chip = [...(chips.current?.children ?? [])].find((el) => el.textContent === name);
      if (chip instanceof HTMLElement) chip.focus({ preventScroll: true });
    });
  };

  return (
    <fieldset className="min-w-0" aria-describedby={`${id}-note`} data-testid="area-picker">
      <legend className="font-semibold text-navy">
        Preferred areas<span className="font-normal text-slate"> (optional)</span>
      </legend>
      <input type="hidden" name="area" value={picked.join(", ")} />
      <p id={`${id}-note`} className="mt-1 text-sm text-slate" aria-live="polite">
        {full ? `${MAX_AREAS} picked, the most you can choose. Tap one to remove it.` : picked.length > 0 ? `${picked.length} of ${MAX_AREAS} picked` : `Tap up to ${MAX_AREAS}`}
      </p>

      <div ref={chips} className="mt-3 flex flex-wrap gap-2">
        {shown.map((name) => {
          const on = picked.includes(name);
          return (
            <button key={name} type="button" aria-pressed={on} disabled={full && !on} onClick={() => toggle(name)} className="nh-chip disabled:opacity-50">
              {on && (
                <svg viewBox="0 0 16 16" aria-hidden="true" className="mr-1.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {name}
            </button>
          );
        })}
      </div>

      {nearby.length > 0 && (
        <div role="group" aria-label="Nearby areas" className="mt-3 flex flex-wrap items-center gap-x-3 rounded-lg bg-tint px-3 py-2">
          <span className="w-full text-sm text-navy sm:w-auto">Nearby, if you&apos;re open to it:</span>
          {nearby.map((name) => (
            <button key={name} type="button" onClick={() => add(name)} className="nh-link min-h-11 font-semibold">
              <span aria-hidden="true">+ </span>
              <span className="sr-only">Add </span>
              {name}
            </button>
          ))}
        </div>
      )}

      <label htmlFor={`${id}-search`} className="sr-only">
        Search all areas
      </label>
      <input
        id={`${id}-search`}
        type="search"
        value={query}
        disabled={full}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault(); // Enter picks the first match; it must not send the form
          const first = found.find((n) => !picked.includes(n));
          if (first) add(first);
        }}
        placeholder={`Search all ${areas.length} areas`}
        autoComplete="off"
        className="nh-field mt-3 disabled:bg-paper"
      />
      {query.trim() !== "" && !full && (
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Matching areas">
          {found.map((name) => (
            <button key={name} type="button" onClick={() => add(name)} aria-pressed={picked.includes(name)} className="nh-chip">
              {name}
            </button>
          ))}
          {found.length === 0 && <p className="text-sm text-slate">No matching area. Add it under &quot;Anything else we should know?&quot;</p>}
        </div>
      )}
      <HelpMeChoose areas={areas} picked={picked} onToggle={toggle} />
      {error && (
        <p data-field-error="area" className="mt-1.5 text-sm font-semibold text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
