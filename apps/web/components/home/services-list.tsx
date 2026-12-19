import Link from "next/link";
import { getServices } from "@/lib/content/services";
import { leadsEnabled } from "@/lib/leads/store";
import { EnquiryCard } from "./enquiry-card";

/** Four services directly after the sample, with the commercial route as prominent as the rest. */
export function ServicesList() {
  const services = getServices().map((s) => ({ slug: s.slug, title: s.title, summary: s.summary }));
  return (
    <section id="services" aria-labelledby="services-heading" className="nh-section border-t border-line bg-paper">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[40rem]">
            <h2 id="services-heading" className="t-h2">
              What kind of property are you considering?
            </h2>
            <p className="mt-3 text-slate">
              New launches, homes you can move into now, resale flats and space for your business, each with its own
              checks and negotiations.
            </p>
          </div>
          <Link href="/services" className="nh-link inline-flex min-h-11 items-center font-semibold">
            Compare all services
          </Link>
        </div>
        <div className="mt-8">
          <EnquiryCard services={services} formsEnabled={leadsEnabled()} />
        </div>
      </div>
    </section>
  );
}
