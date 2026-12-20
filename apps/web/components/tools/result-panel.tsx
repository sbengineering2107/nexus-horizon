"use client";

import { useEffect, useState } from "react";
import { ExpertLink, usePublishSummary } from "./calc-summary";

/**
 * Announces a settled result once inputs stop changing, rather than on every keystroke or slider
 * tick (redesign guide section 13).
 */
export function ResultAnnouncer({ text }: { text: string }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSaid(text), 900);
    return () => clearTimeout(t);
  }, [text]);
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {said}
    </p>
  );
}

/** Results column shared by the calculators: labelled, announced once settled, with the advisor link. */
export function ResultPanel({ children, message, announce }: { children: React.ReactNode; message: string; announce?: string }) {
  usePublishSummary(message);
  return (
    <section id="calc-result" aria-label="Result" className="flex min-w-0 flex-col justify-between rounded-2xl border border-line bg-paper p-5 lg:p-6">
      <div>{children}</div>
      <ResultAnnouncer text={announce ?? ""} />
      <ExpertLink />
    </section>
  );
}

export function ResultRow({ label, value, strong, testId }: { label: string; value: string; strong?: boolean; testId?: string }) {
  return (
    <div className={`flex flex-wrap justify-between gap-x-4 ${strong ? "font-semibold text-navy" : ""}`}>
      <dt className={strong ? "" : "text-slate"}>{label}</dt>
      <dd data-testid={testId} className="ms-auto text-end whitespace-nowrap tabular-nums">
        {value}
      </dd>
    </div>
  );
}

/** The headline figure of a result. */
export function ResultValue({ label, value, testId, tone = "ink" }: { label: string; value: string; testId?: string; tone?: "ink" | "muted" }) {
  return (
    <>
      <p className="text-sm text-slate">{label}</p>
      <p data-testid={testId} className={`mt-1 text-[min(2.25rem,13vw)] leading-tight font-semibold tabular-nums lg:text-[2.75rem] ${tone === "ink" ? "text-navy" : "text-slate"}`}>
        {value}
      </p>
    </>
  );
}

/**
 * Controls beside results: 54 : 46 of the width after a 32 px gap from 1024 px; below that the
 * results follow the controls directly. Long input groups get a "View result" skip link.
 */
export function CalculatorShell({ inputs, results, long = false }: { inputs: React.ReactNode; results: React.ReactNode; long?: boolean }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,54fr)_minmax(0,46fr)]">
      <div className="min-w-0 space-y-6">
        {long && (
          <a href="#calc-result" className="nh-link inline-flex min-h-11 items-center font-semibold lg:hidden">
            View result
          </a>
        )}
        {inputs}
      </div>
      {results}
    </div>
  );
}
