import { NextLink } from "@/components/shared/links";

const STEPS: { title: string; text: string }[] = [
  { title: "Tell us your brief", text: "Budget, preferred areas, configuration and when you want to move." },
  { title: "Get a shortlist", text: "Three to five options that genuinely fit, each with honest pros and cons." },
  { title: "Visit together", text: "Accompanied site visits, planned so you see your shortlist in one day." },
  { title: "Decide and close", text: "Negotiation, document checks, booking and registration support." },
];

const POINTS = [
  {
    title: "Verified before it's shortlisted",
    text: "MahaRERA registration, approvals, possession dates and the developer's delivery record are checked before a project reaches you.",
  },
  {
    title: "Honest trade-offs, in writing",
    text: "Each option comes with what's good and what isn't, so you compare homes on facts rather than brochures.",
  },
  {
    title: "One advisor from first call to keys",
    text: "The person who understands your brief is the one who visits sites with you and stays through booking and registration.",
  },
];

/** The advisor's role and the four steps, in reading order. */
export function Process() {
  return (
    <section aria-labelledby="process-heading" className="nh-section">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h2 id="process-heading" className="t-h2">
            One advisor, four steps
          </h2>
          <NextLink href="/how-we-work">How we work, step by step</NextLink>
        </div>
        <p className="mt-2 text-slate">From first call to the keys in your hand.</p>
        <ol className="mt-8 grid gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} data-testid="step-card" className="border-t border-line pt-4">
              <p className="t-label text-teal">Step {i + 1}</p>
              <h3 className="t-h3 mt-1">{step.title}</h3>
              <p className="mt-2 text-[0.9375rem] text-slate">{step.text}</p>
            </li>
          ))}
        </ol>
        <dl className="mt-10 grid gap-6 rounded-2xl bg-paper p-5 lg:grid-cols-3 lg:p-6">
          {POINTS.map((p) => (
            <div key={p.title}>
              <dt className="font-semibold text-navy">{p.title}</dt>
              <dd className="mt-1 text-[0.9375rem] text-slate">{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
