import type { Metadata } from "next";
import { getTools } from "@/lib/content/tools";
import { buildMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/shared/page-header";
import { ToolCard } from "@/components/tools/tool-card";
import { CtaBand } from "@/components/shared/cta-band";
import { Boundary } from "@/components/shared/links";

const GROUPS = [
  {
    id: "loan" as const,
    heading: "Home loan calculators",
    intro: "Start with eligibility, plan the loan for a specific property, then fine-tune the EMI or check a lower rate.",
  },
  {
    id: "property" as const,
    heading: "Property costs and rental returns",
    intro: "The stamp duty and registration due on the day, and what a property could earn if you rent it out.",
  },
];

export const metadata: Metadata = buildMetadata({
  title: "Home Loan & Property Calculators for Pune Buyers",
  description: "Free home loan, EMI, eligibility, balance transfer, stamp duty and rental yield calculators to plan the full cost of buying property in Pune.",
  path: "/calculators",
});

/** Two groups; each card leads with the buyer's question, then the tool's name, a line and a labelled example. */
export default function ToolsPage() {
  return (
    <>
      <PageHeader
        warm
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Calculators", path: "/calculators" },
        ]}
        title="Home loan and property calculators"
        lead="Plan the real cost of a purchase before you visit a site: what you can borrow, your monthly instalment, the stamp duty and registration due on the day, and what a property could earn in rent."
      />
      {GROUPS.map((g, i) => (
        <div key={g.id}>
          {i > 0 && <Boundary />}
          <section aria-labelledby={`group-${g.id}`} className="nh-section nh-wrap">
            <h2 id={`group-${g.id}`} className="t-h2">
              {g.heading}
            </h2>
            <p className="mt-2 max-w-[46rem] text-slate">{g.intro}</p>
            <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getTools()
                .filter((t) => t.group === g.id)
                .map((t) => (
                  <li key={t.slug}>
                    <ToolCard tool={t} />
                  </li>
                ))}
            </ul>
          </section>
        </div>
      ))}
      <CtaBand
        pagePath="/calculators"
        heading="Want an advisor to check your numbers?"
        text="Tell us your budget and what you are looking for. Consultations are always free."
      />
    </>
  );
}
