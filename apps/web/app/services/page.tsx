import type { Metadata } from "next";
import Link from "next/link";
import { getServices } from "@/lib/content/services";
import { SERVICE_GUIDE } from "@/lib/content/service-guide";
import { buildMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/shared/page-header";
import { CtaBand } from "@/components/shared/cta-band";
import { ScrollTable } from "@/components/shared/scroll-table";
import { Boundary, RouteLink } from "@/components/shared/links";
import { Icon } from "@/components/shared/icons";
import { SERVICE_ROUTE } from "@/lib/content/service-route";

export const metadata: Metadata = buildMetadata({
  title: "Real Estate Advisory Services in Pune",
  description:
    "New project advisory, ready-to-move homes, resale flats and commercial space in Pune. See how Nexus Horizon Advisors helps at each step.",
  path: "/services",
});

export default function ServicesPage() {
  const services = getServices();
  return (
    <>
      <PageHeader
        warm
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]}
        eyebrow="Real estate advisory services in Pune"
        title="What kind of property are you considering?"
        lead="Whether you are buying your first home, moving into something ready today, buying from an owner or finding space for your business, here is how we help."
      />
      <section aria-label="Our four services" className="nh-section">
        <div className="nh-wrap">
          <ul className="grid gap-y-8 md:grid-cols-2 md:gap-x-8 xl:grid-cols-4 xl:gap-x-0">
            {services.map((s, i) => {
              const g = SERVICE_GUIDE[s.slug];
              const r = SERVICE_ROUTE[s.slug];
              return (
                <li
                  key={s.slug}
                  className={`flex min-w-0 flex-col border-t border-line pt-6 md:border-t-0 md:pt-0 xl:px-6 ${i > 0 ? "xl:border-l xl:border-line" : "xl:pl-0"} ${i === services.length - 1 ? "xl:pr-0" : ""}`}
                >
                  <Icon name={r.icon} size={28} className="text-teal" />
                  <h2 className="t-h3 mt-3">{s.title}</h2>
                  <p className="mt-2 text-[0.9375rem] text-slate">{g.suits}</p>
                  <ul className="mt-4 mb-5 space-y-2 text-[0.9375rem]">
                    {g.checks.map((c) => (
                      <li key={c} className="flex gap-2">
                        <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-teal" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {c}
                      </li>
                    ))}
                  </ul>
                  <RouteLink href={`/services/${s.slug}`} className="mt-auto self-start">
                    {r.label}
                  </RouteLink>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <Boundary />
      <section aria-label="Compare the services" className="nh-section">
        <div className="nh-wrap">
          <section aria-labelledby="compare-heading">
            <h2 id="compare-heading" className="t-h2">
              Compare the services
            </h2>
            <div className="mt-5">
              <ScrollTable label="How the four services compare">
                <table className="nh-table" data-cols="3">
                  <caption className="sr-only">How the four services compare</caption>
                  <thead>
                    <tr>
                      <th scope="col">Service</th>
                      <th scope="col">What it covers</th>
                      <th scope="col">What we check</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((s) => (
                      <tr key={s.slug}>
                        <th scope="row">
                          <Link href={`/services/${s.slug}`} className="nh-link">
                            {s.title}
                          </Link>
                        </th>
                        <td>{s.summary}</td>
                        <td>{SERVICE_GUIDE[s.slug].checks.join("; ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollTable>
            </div>
          </section>
        </div>
      </section>
      <CtaBand
        pagePath="/services"
        heading="Not sure yet?"
        text="Describe what you're looking for and we'll point you to the right starting place."
      />
    </>
  );
}
