"use client";

import { useState } from "react";

type Corner = "Cheap" | "Fast" | "Good";
type Pair = { label: string; missing: Corner; edge: string; home: string; gives: string; risk: string };

const POINTS: Record<Corner, { x: number; y: number; tx: number; ty: number }> = {
  Cheap: { x: 180, y: 46, tx: 180, ty: 26 },
  Fast: { x: 56, y: 186, tx: 56, ty: 218 },
  Good: { x: 304, y: 186, tx: 304, ty: 218 },
};

const PAIRS: Pair[] = [
  {
    label: "Cheap + fast",
    missing: "Good",
    edge: "M180 46L56 186",
    home: "Often an older resale flat",
    gives: "a newer home",
    risk: "Check the title, society dues and building age.",
  },
  {
    label: "Cheap + good",
    missing: "Fast",
    edge: "M180 46L304 186",
    home: "Often an under-construction flat",
    gives: "time",
    risk: "Budget for GST, rent while you wait and possible delay.",
  },
  {
    label: "Fast + good",
    missing: "Cheap",
    edge: "M56 186H304",
    home: "Often a ready-to-move flat in a settled area",
    gives: "a low price",
    risk: "Check the OC and compare recent sale prices.",
  },
];

/** Cheap / fast / good diagram for the "pick two" guide: each button lights one side of the roof. */
export function PickTwo() {
  const [active, setActive] = useState(0);
  const pair = PAIRS[active]!;

  return (
    <div data-testid="pick-two" className="my-8 rounded-2xl border border-line bg-paper p-4 sm:p-6">
      <div role="group" aria-label="Choose two" className="grid grid-cols-3 gap-2">
        {PAIRS.map((p, i) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`min-h-12 cursor-pointer rounded-lg border px-1.5 py-2 text-[0.9375rem] leading-5 font-semibold transition-colors sm:text-base ${
              i === active ? "border-navy bg-navy text-white" : "border-field bg-white text-navy hover:bg-tint"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 230" aria-hidden="true" className="mx-auto mt-4 block w-full max-w-[26rem]">
        <path d="M180 46L56 186H304Z" fill="#fff" stroke="var(--color-navy)" strokeWidth="4" strokeLinejoin="round" />
        <path d={pair.edge} fill="none" stroke="var(--color-gold)" strokeWidth="10" strokeLinecap="round" />
        {(Object.keys(POINTS) as Corner[]).map((c) => {
          const p = POINTS[c];
          const off = c === pair.missing;
          return (
            <g key={c}>
              <circle cx={p.x} cy={p.y} r="9" fill={off ? "#fff" : "var(--color-navy)"} stroke={off ? "var(--color-field)" : "var(--color-paper)"} strokeWidth="3" />
              <text x={p.tx} y={p.ty} textAnchor="middle" fontSize="18" fontWeight="600" fill={off ? "var(--color-field)" : "var(--color-navy)"} textDecoration={off ? "line-through" : undefined}>
                {c}
              </text>
            </g>
          );
        })}
      </svg>
      <div aria-live="polite" className="mt-3 text-center text-base leading-6">
        <span className="block text-lg leading-7 font-semibold text-navy">{pair.home}</span>
        <span className="mt-1 block">
          You give up: <strong>{pair.gives}</strong>
        </span>
        <span className="mt-1 block text-slate">{pair.risk}</span>
      </div>
    </div>
  );
}
