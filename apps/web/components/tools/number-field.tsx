"use client";

import { useEffect, useId, useState } from "react";

type Props = {
  label: string;
  value: number;
  /** Receives the number, or NaN while the box is empty (required) or unreadable, so no stale result shows. */
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  /** Text shown beside the label for the current value, e.g. "₹50 L" (hidden while the value is unreadable). */
  display?: string;
  /** Hide the slider (e.g. for optional fields where the range is open). */
  slider?: boolean;
  /** Optional fields treat an empty box as 0, as before. */
  optional?: boolean;
  /** Unit shown outside the editable value, e.g. "₹", "%", "years". */
  unit?: string;
};

/**
 * A labelled number input with a matching range slider; both stay in sync (redesign guide section 13).
 * What the visitor types is kept as typed while editing: an empty box is not turned into zero and a
 * half-typed decimal is not rounded. Until the box holds a number, the calculator receives NaN and
 * shows its own guidance instead of a figure. Arrow keys step the value; the slider is a mouse and
 * touch shortcut for the same field.
 */
export function NumberField({ label, value, onChange, min, max, step, display, slider = true, optional, unit }: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const [text, setText] = useState(() => (optional && value === 0 ? "" : String(value)));

  // Follow outside changes (the slider) without disturbing what is being typed.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- keep the box in step with the slider
    setText((t) => {
      if (!Number.isFinite(value)) return t;
      const typed = t.trim() === "" ? (optional ? 0 : NaN) : Number(t);
      return typed === value ? t : optional && value === 0 ? "" : String(value);
    });
  }, [value, optional]);

  const commit = (raw: string) => {
    setText(raw);
    const trimmed = raw.trim();
    if (trimmed === "") return onChange(optional ? 0 : NaN);
    const n = Number(trimmed);
    onChange(Number.isFinite(n) ? n : NaN);
  };

  const empty = text.trim() === "";
  const unreadable = !Number.isFinite(value);
  const problem = unreadable ? (empty ? "Enter a number to see the result." : "Enter a number using digits only.") : null;
  const sliderValue = Number.isFinite(value) ? Math.min(Math.max(value, min), max) : min;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-semibold text-navy">
          {label}
        </label>
        {display && !unreadable && (
          <span aria-hidden="true" className="text-sm whitespace-nowrap text-slate tabular-nums">
            {display}
          </span>
        )}
      </div>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={text}
          placeholder={optional ? "Leave blank if unknown" : undefined}
          aria-invalid={unreadable || undefined}
          aria-describedby={problem ? hintId : undefined}
          onChange={(e) => commit(e.target.value)}
          className={`nh-field !text-lg tabular-nums ${unit ? "pr-16" : ""}`}
        />
        {unit && (
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 mt-[3px] -translate-y-1/2 text-sm text-slate">
            {unit}
          </span>
        )}
      </div>
      {problem && (
        <p id={hintId} className="mt-1.5 text-sm font-semibold text-error">
          {problem}
        </p>
      )}
      {slider && (
        <input
          type="range"
          aria-hidden="true"
          tabIndex={-1}
          min={min}
          max={max}
          step={step}
          value={sliderValue}
          onChange={(e) => commit(e.target.value)}
          className="nh-range mt-4 w-full"
        />
      )}
    </div>
  );
}
