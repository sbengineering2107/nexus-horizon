"use client";

import { useState } from "react";
import Link from "next/link";
import { enquiryHref } from "@/lib/enquiry";
import type { ServiceSlug } from "@/lib/content/services";

type Option = { slug: ServiceSlug; title: string; summary: string };

/**
 * The four services, each with two separate actions (redesign guide section 06): the title opens
 * the service page, and "Choose for my call" sets the preference that the callback link carries
 * (/contact?service=<slug>, the repository's existing service values). Choosing again clears it.
 * With lead forms off, the callback continues on WhatsApp with the service in the message.
 */
export function EnquiryCard({ services, formsEnabled = false }: { services: Option[]; formsEnabled?: boolean }) {
  const [selected, setSelected] = useState<ServiceSlug | null>(null);
  const chosen = services.find((s) => s.slug === selected);
  const label = chosen ? `Request a free call about ${chosen.title}` : "Request a free call";
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {services.map((s) => {
          const active = s.slug === selected;
          return (
            <li key={s.slug} className={`nh-card flex flex-col ${active ? "!border-teal bg-tint" : ""}`}>
              <h3 className="t-h3">
                <Link href={`/services/${s.slug}`} className="hover:underline hover:underline-offset-[3px]">
                  {s.title}
                </Link>
              </h3>
              <p className="mt-2 mb-4 text-[0.9375rem] text-slate">{s.summary}</p>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(active ? null : s.slug)}
                className="nh-btn nh-btn-secondary mt-auto aria-pressed:!border-teal aria-pressed:!bg-teal aria-pressed:!text-white"
              >
                {active ? "Chosen for my call" : "Choose for my call"}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        {formsEnabled ? (
          <Link data-testid="service-enquiry" data-primary-cta href={chosen ? `/contact?service=${chosen.slug}` : "/contact"} className="nh-btn nh-btn-primary">
            {label}
          </Link>
        ) : (
          <a data-testid="service-enquiry" data-primary-cta href={enquiryHref(chosen?.slug)} target="_blank" rel="noopener" className="nh-btn nh-btn-primary">
            {label}
          </a>
        )}
        {chosen && (
          <button type="button" onClick={() => setSelected(null)} className="nh-link min-h-11 font-semibold">
            Clear selection
          </button>
        )}
        <p aria-live="polite" className="sr-only">
          {chosen ? `${chosen.title} chosen for your call.` : ""}
        </p>
      </div>
    </div>
  );
}
