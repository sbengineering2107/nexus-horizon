"use client";

import { useId, useState } from "react";
import { MAX_AREAS, type AreaOption } from "@/lib/leads/areas";
import { NEWER_AREAS, WORK_AREAS, suggestAreas, type WorkArea } from "@/lib/leads/choose";

type Props = { areas: AreaOption[]; picked: string[]; onToggle: (name: string) => void };

/**
 * "Not sure? Help me choose": a short panel under Preferred areas. Suggestions are ticked into the
 * same picks, and the two answers go with the form so the advisor sees them.
 */
export function HelpMeChoose({ areas, picked, onToggle }: Props) {
  const [open, setOpen] = useState(false);
  const [work, setWork] = useState<WorkArea | null>(null);
  const [newer, setNewer] = useState(false);
  const id = useId();

  const names = work ? suggestAreas(work, newer) : [];
  const full = picked.length >= MAX_AREAS;

  return (
    <div className="mt-2">
      {work && (
        <>
          <input type="hidden" name="workArea" value={work} />
          <input type="hidden" name="newerHomes" value={newer ? "yes" : "any"} />
        </>
      )}
      <button type="button" aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen(!open)} className="nh-link min-h-11 font-semibold">
        {open ? "Close the area helper" : "Not sure? Help me choose"}
      </button>
      <div id={`${id}-panel`} hidden={!open} data-testid="help-me-choose" className="mt-1 space-y-4 rounded-lg border border-line bg-paper p-4">
        <div role="group" aria-labelledby={`${id}-work`}>
          <p id={`${id}-work`} className="font-semibold text-navy">
            Where do you travel for work most days?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {WORK_AREAS.map((w) => (
              <button key={w.value} type="button" aria-pressed={work === w.value} onClick={() => setWork(work === w.value ? null : w.value)} className="nh-chip">
                {w.label}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-labelledby={`${id}-newer`}>
          <p id={`${id}-newer`} className="font-semibold text-navy">
            Do you want newer housing?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" aria-pressed={newer} onClick={() => setNewer(true)} className="nh-chip">
              Yes
            </button>
            <button type="button" aria-pressed={!newer} onClick={() => setNewer(false)} className="nh-chip">
              No preference
            </button>
          </div>
        </div>
        <div aria-live="polite">
          {names.length > 0 && (
            <>
              <p className="font-semibold text-navy">Areas to look at first</p>
              <ul className="mt-1 divide-y divide-line">
                {names.map((name) => {
                  const on = picked.includes(name);
                  return (
                    <li key={name} className="flex items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-navy">{name}</p>
                        <p className="text-sm text-slate">{areas.find((a) => a.name === name)?.suits}</p>
                      </div>
                      <button type="button" aria-pressed={on} disabled={full && !on} onClick={() => onToggle(name)} className="nh-chip shrink-0 disabled:opacity-50">
                        {on ? "Added" : "Add"}
                        <span className="sr-only"> {name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {newer && !names.some((n) => NEWER_AREAS.includes(n)) && (
                <p className="text-sm text-slate">These are established areas. An advisor can tell you about newer homes in them.</p>
              )}
              <p className="text-sm text-slate">An advisor will check these against your budget on the call.</p>
            </>
          )}
          {work === "elsewhere" && <p className="text-sm text-slate">Send the form and an advisor will suggest areas that suit your commute and budget.</p>}
        </div>
      </div>
    </div>
  );
}
