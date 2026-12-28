import Link from "next/link";
import type { Tool } from "@/lib/content/tools";
import { webApplicationJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { FaqList } from "@/components/shared/faq-list";
import { getTools, LOAN_JOURNEY } from "@/lib/content/tools";
import { LoanGuide } from "./loan-guide";
import { postsRelatedTo } from "@/lib/content/blog";
import { RelatedGuides } from "@/components/blog/related-guides";
import { CalcSummaryProvider } from "./calc-summary";
import { getAreaOptions } from "@/lib/content/area-options";
import { getServices } from "@/lib/content/services";
import { CalculatorLeadForm } from "@/components/leads/calculator-lead-form";
import { leadsEnabled } from "@/lib/leads/store";
import { Boundary } from "@/components/shared/links";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Services that fit each calculator's question. */
const TOOL_SERVICES: Record<Tool["slug"], { href: string; label: string }[]> = {
  "loan-eligibility-calculator": [
    { href: "/services/new-projects", label: "New Project Advisory" },
    { href: "/services/ready-to-move", label: "Ready-to-Move Properties" },
  ],
  "home-loan-calculator": [
    { href: "/services/new-projects", label: "New Project Advisory" },
    { href: "/services/resale", label: "Resale & Secondary Market" },
  ],
  "emi-calculator": [
    { href: "/services/new-projects", label: "New Project Advisory" },
    { href: "/services/resale", label: "Resale & Secondary Market" },
  ],
  "loan-transfer-calculator": [{ href: "/services/resale", label: "Resale & Secondary Market" }],
  "stamp-duty-calculator": [
    { href: "/services/new-projects", label: "New Project Advisory" },
    { href: "/services/resale", label: "Resale & Secondary Market" },
  ],
  "rental-yield-calculator": [{ href: "/services/commercial", label: "Commercial & Office Spaces" }],
};

/**
 * Calculator page (redesign guide section 13): breadcrumb, H1 and one-sentence description; the
 * controls and labelled result (with any chart and schedule); the contextual callback, which sends
 * the current result as it always has; then the method, FAQs and related destinations.
 */
export function ToolPage({ tool, children, explainer }: { tool: Tool; children: React.ReactNode; explainer: React.ReactNode }) {
  const path = `/calculators/${tool.slug}`;
  const other = getTools().filter((t) => t.slug !== tool.slug);
  const forms = leadsEnabled();
  return (
    <>
      <JsonLd data={webApplicationJsonLd({ title: tool.title, short: tool.short, path })} />
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Calculators", path: "/calculators" },
          { name: tool.title, path },
        ]}
        eyebrow={tool.question}
        title={tool.title}
        lead={tool.short}
      />
      <div className="nh-wrap nh-section">
        {/* Tool workspace: centred, up to 1200 px inside the 1440 px grid. */}
        <div className="mx-auto max-w-(--nh-tool)">
        <CalcSummaryProvider formEnabled={forms}>
          {children}
          {forms && (
            <section
              id="calc-lead-section"
              aria-labelledby="calc-lead"
              className="mt-10 grid gap-6 rounded-2xl border border-line bg-paper p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10 lg:p-8"
            >
              <div>
                <h2 id="calc-lead" className="t-h3">
                  Want an advisor to check these numbers?
                </h2>
                <p className="mt-2 text-slate">
                  Leave your number and we&apos;ll call you back. Your current result is sent along, so you won&apos;t have
                  to explain it again. Only your name and mobile number are required.
                </p>
              </div>
              <CalculatorLeadForm
                sourcePage={path}
                services={getServices().map((s) => ({ value: s.slug, label: s.title }))}
                areas={getAreaOptions()}
              />
            </section>
          )}
        </CalcSummaryProvider>
        {LOAN_JOURNEY.includes(tool.slug) && (
          <div className="mt-10">
            <LoanGuide current={tool.slug} />
          </div>
        )}
        </div>
      </div>
      <Boundary />
      <div className="nh-wrap nh-section">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(16.25rem,19rem)] lg:gap-8">
          <div className="min-w-0">
            <div className="prose-nh">{explainer}</div>
            <p className="t-meta mt-6 text-slate">
              Last updated <time dateTime={tool.updated}>{dateFmt.format(new Date(tool.updated))}</time>
            </p>
            <div className="mt-12">
              <FaqList faqs={tool.faqs} />
            </div>
          </div>
          <aside aria-label="Related" className="min-w-0 space-y-8 lg:border-l lg:border-line lg:pl-8">
            <nav aria-label="Other calculators">
              <h2 className="t-label text-slate">Other calculators</h2>
              <ul className="mt-3 space-y-2">
                {other.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/calculators/${t.slug}`} className="nh-link">
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Related services">
              <h2 className="t-label text-slate">Services</h2>
              <ul className="mt-3 space-y-2">
                {TOOL_SERVICES[tool.slug].map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="nh-link">
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <RelatedGuides posts={postsRelatedTo({ tool: tool.slug })} />
          </aside>
        </div>
      </div>
    </>
  );
}
