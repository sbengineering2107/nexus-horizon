/** The "at a glance" signals and the per-section takeaways on a project page (server-rendered). */
import { Lightbulb } from "lucide-react";
import type { Signal, Tone } from "@/lib/projects/signals";

const TONE = {
  good: { dot: "bg-emerald-600", ring: "border-emerald-600/30", text: "text-emerald-800", word: "Good sign" },
  watch: { dot: "bg-gold", ring: "border-gold/50", text: "text-gold-deep", word: "Worth checking" },
  neutral: { dot: "bg-mist-strong", ring: "border-line", text: "text-slate", word: "For information" },
} satisfies Record<Tone, unknown>;

/** Six signals, each a jump link into the section that explains it, with the rule behind it. */
export function AtAGlance({ signals }: { signals: Signal[] }) {
  const watch = signals.filter((s) => s.tone === "watch").length;
  const good = signals.filter((s) => s.tone === "good").length;
  return (
    <section id="at-a-glance" aria-labelledby="glance-h" className="scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="glance-h" className="text-2xl sm:text-[1.75rem]">
          At a glance
        </h2>
        <p className="text-sm text-slate">
          {good + watch > 0
            ? `${good} good sign${good === 1 ? "" : "s"}, ${watch} worth checking. Tap one to see the detail.`
            : "More signals appear once we have checked the project on MahaRERA."}
        </p>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {signals.map((s) => {
          const t = TONE[s.tone];
          return (
            <li key={s.key} className={`rounded-xl border bg-white ${t.ring}`}>
              <a href={`#${s.section}`} className="group block p-4 pb-2 no-underline">
                <span className="flex items-center gap-2 text-sm text-slate">
                  <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${t.dot}`} />
                  {s.label}
                  <span className="sr-only">: {t.word}</span>
                </span>
                <span className="mt-1.5 block font-semibold text-basalt group-hover:text-navy group-hover:underline group-hover:underline-offset-4">
                  {s.title}
                </span>
              </a>
              <details className="group/why px-4 pb-3">
                <summary className={`cursor-pointer list-none text-xs font-semibold ${t.text} [&::-webkit-details-marker]:hidden`}>
                  <span className="underline decoration-dotted underline-offset-2">How we set this</span>
                </summary>
                <p className="mt-1.5 text-xs leading-relaxed text-slate">{s.why}</p>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** "What this means for you": one plain line closing a section. */
export function Takeaway({ text }: { text: string }) {
  return (
    <div className="mt-6 flex gap-3 rounded-lg border-l-4 border-gold bg-white px-4 py-3">
      <span className="mt-0.5 text-gold-deep">
        <Lightbulb size={18} strokeWidth={1.9} aria-hidden />
      </span>
      <p className="text-basalt">
        <span className="font-semibold">What this means for you: </span>
        {text}
      </p>
    </div>
  );
}
