"use client";

import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ChecklistStep } from "@/lib/projects/signals";

/**
 * "Your checklist": ticks off each section once the buyer has scrolled to its end, nudges them to
 * the next one, and once everything is checked, points them to the site-visit form. A slim bar on
 * phones (dismissable) and a list beside the form on large screens. Nothing is stored or sent.
 */
export function Checklist({ steps }: { steps: ChecklistStep[] }) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const ends = steps.map((s) => document.querySelector(`[data-check-end="${s.id}"]`)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).map((e) => (e.target as HTMLElement).dataset.checkEnd!);
        if (seen.length) setDone((prev) => (seen.every((id) => prev.has(id)) ? prev : new Set([...prev, ...seen])));
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    ends.forEach((el) => io.observe(el));
    // A fast scroll can jump straight past a 1 px end marker, so also count any section whose end
    // is already above the same line (85% of the viewport), checked once per frame while scrolling.
    let frame = 0;
    const sweep = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const line = window.innerHeight * 0.85;
        const passed = ends.filter((el) => el.getBoundingClientRect().top <= line).map((el) => (el as HTMLElement).dataset.checkEnd!);
        if (passed.length) setDone((prev) => (passed.every((id) => prev.has(id)) ? prev : new Set([...prev, ...passed])));
      });
    };
    window.addEventListener("scroll", sweep, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sweep);
    };
  }, [steps]);

  const count = steps.filter((s) => done.has(s.id)).length;
  const complete = count === steps.length;
  const next = steps.find((s) => !done.has(s.id));

  const dots = (
    <ol className="flex items-center gap-1.5" aria-hidden="true">
      {steps.map((s) => (
        <li
          key={s.id}
          className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-300 ${
            done.has(s.id) ? "checklist-pop bg-emerald-600 text-white" : "bg-mist text-transparent"
          }`}
        >
          <Check size={12} strokeWidth={3} />
        </li>
      ))}
    </ol>
  );

  return (
    <>
      {/* Large screens: beside the form. */}
      <nav aria-label="Your checklist" className="hidden rounded-xl border border-line bg-white p-5 lg:block">
        <p className="flex items-baseline justify-between gap-3">
          <span className="font-semibold text-basalt">Your checklist</span>
          <span className="text-sm tabular-nums text-slate" aria-live="polite">
            {count} of {steps.length} checked
          </span>
        </p>
        <ul className="mt-3 space-y-1">
          {steps.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="flex items-center gap-2.5 rounded-md px-1.5 py-1 text-[0.95rem] text-basalt no-underline hover:bg-mist/60">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                    done.has(s.id) ? "checklist-pop bg-emerald-600 text-white" : "border border-mist-strong text-transparent"
                  }`}
                >
                  <Check size={12} strokeWidth={3} aria-hidden />
                </span>
                <span className={done.has(s.id) ? "text-slate" : ""}>{s.label}</span>
                <span className="sr-only">{done.has(s.id) ? " (checked)" : ""}</span>
              </a>
            </li>
          ))}
        </ul>
        {complete && (
          <p className="mt-3 text-sm font-semibold text-emerald-800">
            All checked.{" "}
            <a href="#visit" className="text-navy underline underline-offset-4">
              Book a free site visit
            </a>
          </p>
        )}
      </nav>

      {/* Phones and tablets: a slim bar pinned to the bottom. */}
      {!hidden && (
        <div
          data-checklist-bar
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:hidden"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="mx-auto flex max-w-3xl items-center gap-3 py-2.5 pl-4 pr-2">
            <div className="min-w-0 flex-1">
              {dots}
              <p className="mt-1 truncate text-xs text-slate" aria-live="polite">
                {complete ? "All checked" : `${count} of ${steps.length} checked`}
              </p>
            </div>
            {complete ? (
              <a href="#visit" className="shrink-0 rounded-md bg-navy px-3.5 py-2 text-sm font-semibold text-white no-underline">
                Book a free site visit
              </a>
            ) : (
              next && (
                <a href={`#${next.id}`} className="shrink-0 rounded-md border border-navy px-3 py-2 text-sm font-semibold text-navy no-underline">
                  Next: {next.label}
                </a>
              )
            )}
            <button
              type="button"
              onClick={() => setHidden(true)}
              aria-label="Hide checklist"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate hover:bg-mist"
            >
              <X size={18} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
