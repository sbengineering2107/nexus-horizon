import { getServices } from "@/lib/content/services";
import { leadsEnabled } from "@/lib/leads/store";
import { NextLink } from "@/components/shared/links";
import { EnquiryCard } from "./enquiry-card";

/** Four services directly after the sample, with the commercial route as prominent as the rest. */
export function ServicesList() {
  const services = getServices().map((s) => ({ slug: s.slug, title: s.title, summary: s.summary }));
  return (
    <section id="services" aria-labelledby="services-heading" className="nh-section">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h2 id="services-heading" className="t-h2">
            How can we help?
          </h2>
          <NextLink href="/services">Compare all services</NextLink>
        </div>
        <p className="mt-2 max-w-[40rem] text-slate">
          New launches, homes you can move into now, resale flats and space for your business, each with its own checks and
          negotiations.
        </p>
        <div className="mt-8">
          <EnquiryCard services={services} formsEnabled={leadsEnabled()} />
        </div>
      </div>
    </section>
  );
}
