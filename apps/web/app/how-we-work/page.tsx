import type { Metadata } from "next";
import Link from "next/link";
import { STEPS, type Faq } from "@/lib/content/company";
import { buildMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/shared/page-header";
import { FaqList } from "@/components/shared/faq-list";
import { CtaBand } from "@/components/shared/cta-band";
import { NextLink } from "@/components/shared/links";

export const metadata: Metadata = buildMetadata({
  title: "How We Work: From Brief to Registration",
  description:
    "How we work with Pune property buyers: your brief, a verified shortlist, site visits together, then negotiation, documents and registration.",
  path: "/how-we-work",
});

const FAQS: Faq[] = [
  {
    q: "Do I have to buy through you after a consultation?",
    a: "No. Consultations are always free and carry no obligation. Many people use the first conversation just to understand their budget and options.",
  },
  {
    q: "How are fees agreed?",
    a: "There is nothing to pay for a consultation. If a fee applies to a transaction, we agree it with you in writing before we start work on it.",
  },
  {
    q: "Do you replace my lawyer?",
    a: "No. We check the documents a buyer should see and flag what needs attention, but for title opinions and agreements you should use your own lawyer. We work alongside them.",
  },
  {
    q: "How long does it take to get a shortlist?",
    a: "It depends on how specific the brief is and how much is available in your areas. We share options as soon as they pass our checks rather than waiting to send a long list.",
  },
];

const CHECKS = [
  "MahaRERA registration, completion date and quarterly progress for new projects",
  "Occupancy and completion certificates for ready homes",
  "Title chain, society papers, dues and loan closure for resale flats",
  "Permitted commercial use, lease terms and fire compliance for offices",
  "The full cost: stamp duty, registration, GST, parking, deposits and loan charges",
];

/** Four steps as an ordered list (4 columns from 1280 px, 2 from 768 px), each with its deliverable. */
export default function HowWeWorkPage() {
  return (
    <>
      <PageHeader
        warm
        crumbs={[
          { name: "Home", path: "/" },
          { name: "How we work", path: "/how-we-work" },
        ]}
        title="How we work"
        lead="Four steps from your first message to registration. Consultations are always free, and you decide at every step whether to go further."
      />

      <div className="nh-wrap nh-section">
        <ol aria-label="Steps" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="nh-card flex flex-col">
              <p className="t-label text-teal">Step {i + 1}</p>
              <h2 className="t-h3 mt-1">{s.title}</h2>
              <p className="mt-2 text-slate">{s.summary}</p>
              <p className="mt-4 text-sm font-semibold text-navy">What you get</p>
              <ul className="mt-2 space-y-2 text-[0.9375rem]">
                {s.youGet.map((g) => (
                  <li key={g} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    {g}
                  </li>
                ))}
              </ul>
              {i === 1 && (
                <NextLink href="/#sample-shortlist" className="mt-3">
                  View the sample shortlist
                </NextLink>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="checks" className="nh-notice">
            <h2 id="checks" className="t-h3">
              What we check before recommending
            </h2>
            <ul className="mt-4 space-y-2.5">
              {CHECKS.map((c) => (
                <li key={c} className="flex gap-3">
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-teal" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {c}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="cost" className="nh-card">
            <h2 id="cost" className="t-h3">
              What it costs you
            </h2>
            <p className="mt-4">
              Consultations are always free. If a fee applies to a transaction, we agree it with you in writing before we
              start work on it, so there are no surprises later.
            </p>
            <p className="mt-4 text-slate">
              Want the numbers first? Use our{" "}
              <Link href="/calculators" className="nh-link font-semibold">
                home loan and stamp duty calculators
              </Link>
              .
            </p>
          </section>
        </div>

        <div className="mt-12 max-w-(--nh-read)">
          <FaqList faqs={FAQS} />
        </div>
      </div>
      <CtaBand
        pagePath="/how-we-work"
        heading="Start with step one"
        text="Tell us your budget, areas and timeline. We'll come back with what fits."
      />
    </>
  );
}
