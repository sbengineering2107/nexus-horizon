"use client";

import { Car, TrainFront } from "lucide-react";
import { useState } from "react";
import { barPct } from "@/lib/projects/visuals";
import { commuteFeel } from "@/lib/projects/signals";

type Item = { to: string; minutes: number; mode: "car" | "metro" };

/** Commute bars, with "Where do you work?" chips that highlight the buyer's own trip. */
export function CommutePicker({ items }: { items: Item[] }) {
  const [mine, setMine] = useState<string | null>(null);
  const max = Math.max(...items.map((i) => i.minutes));
  const picked = items.find((i) => i.to === mine);
  return (
    <div>
      <fieldset>
        <legend className="text-sm font-semibold text-basalt">Where do you work or travel most?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {items.map((c) => (
            <button
              key={c.to}
              type="button"
              aria-pressed={mine === c.to}
              onClick={() => setMine(mine === c.to ? null : c.to)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                mine === c.to ? "border-navy bg-navy text-white" : "border-mist-strong bg-white text-basalt hover:border-navy"
              }`}
            >
              {c.to}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="mt-3 min-h-6 text-basalt" aria-live="polite">
        {picked && (
          <>
            <span className="font-semibold">
              {picked.minutes} min {picked.mode === "metro" ? "by metro" : "by car"}
            </span>{" "}
            to {picked.to}: {commuteFeel(picked.minutes)}.
          </>
        )}
      </p>
      <ul className="mt-3 space-y-3.5">
        {items.map((c) => {
          const Icon = c.mode === "metro" ? TrainFront : Car;
          const on = mine === c.to;
          const dim = mine !== null && !on;
          return (
            <li key={c.to} className={`grid grid-cols-[1.5rem_1fr] items-center gap-x-3 transition-opacity ${dim ? "opacity-45" : ""}`}>
              <span className={on ? "text-gold-deep" : "text-navy"}>
                <Icon size={20} strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className={on ? "font-semibold text-basalt" : "text-basalt"}>{c.to}</span>
                  <span className="font-semibold tabular-nums text-basalt">
                    {c.minutes} min {c.mode === "metro" ? "by metro" : "by car"}
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-mist" aria-hidden="true">
                  <div className={`h-full rounded-full ${on ? "bg-gold" : "bg-navy-soft"}`} style={{ width: `${barPct(c.minutes, max)}%` }} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
