"use client";

import { useState } from "react";
import Link from "next/link";
import { enquiryHref } from "@/lib/enquiry";
import type { ServiceSlug } from "@/lib/content/services";
import { Icon } from "@/components/shared/icons";
import { SERVICE_ROUTE as ROUTE } from "@/lib/content/service-route";

type Option = { slug: ServiceSlug; title: string; summary: string };

/**
 * The four services as open columns, each with two separate actions: a tinted link that opens the
 * service page, and "Select for my call", which sets the preference the callback link carries
 * (/contact?service=<slug>, the repository's existing values). Selecting again clears it.
 * With lead forms off, the callback continues on WhatsApp with the service in the message.
 */
export function EnquiryCard({ services, formsEnabled = false }: { services: Option[]; formsEnabled?: boolean }) {
  const [selected, setSelected] = useState<ServiceSlug | null>(null);
  const chosen = services.find((s) => s.slug === selected);
  const label = chosen ? `Request a free call about ${chosen.title}` : "Request a free call";
  return (
    <div>
      <ul className="grid gap-y-8 md:grid-cols-2 md:gap-x-8 xl:grid-cols-4 xl:gap-x-0">
        {services.map((s, i) => {
          const active = s.slug === selected;
          return (
            <li
              key={s.slug}
              data-service={s.slug}
              className={`flex min-w-0 flex-col border-t border-line pt-6 md:border-t-0 md:pt-0 xl:px-6 ${i > 0 ? "xl:border-l xl:border-line" : "xl:pl-0"} ${i === services.length - 1 ? "xl:pr-0" : ""}`}
            >
              <Icon name={ROUTE[s.slug].icon} size={28} className="text-teal" />
              <h3 className="t-h3 mt-3">{s.title}</h3>
              <p className="mt-2 mb-5 text-[0.9375rem] text-slate">{s.summary}</p>
              <div className="mt-auto flex flex-col items-start gap-2">
                <Link href={`/services/${s.slug}`} className="nh-route">
                  <span className="nh-label">{ROUTE[s.slug].label}</span>
                  <Icon name="right" />
                </Link>
                <button
                  type="button"
                  aria-pressed={active}
                  aria-label={`${active ? "Selected" : "Select"} for my call: ${s.title}`}
                  onClick={() => setSelected(active ? null : s.slug)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-field bg-white px-3.5 text-[0.9375rem] font-semibold text-navy transition-colors duration-150 hover:bg-paper aria-pressed:border-teal aria-pressed:bg-teal aria-pressed:text-white"
                >
                  <span aria-hidden="true" className="flex h-4 w-4 items-center justify-center rounded-full border border-current text-[0.625rem]">
                    {active ? "✓" : ""}
                  </span>
                  {active ? "Selected for my call" : "Select for my call"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="nh-actions mt-8 items-center">
        {formsEnabled ? (
          <Link data-testid="service-enquiry" data-primary-cta href={chosen ? `/contact?service=${chosen.slug}` : "/contact"} className="nh-btn nh-btn-primary">
            {label}
            <Icon name="right" />
          </Link>
        ) : (
          <a data-testid="service-enquiry" data-primary-cta href={enquiryHref(chosen?.slug)} target="_blank" rel="noopener" className="nh-btn nh-btn-primary">
            {label}
            <Icon name="right" />
          </a>
        )}
        {chosen && (
          <button type="button" onClick={() => setSelected(null)} className="nh-link min-h-11 font-semibold">
            Clear selection
          </button>
        )}
        <p aria-live="polite" className="sr-only">
          {chosen ? `${chosen.title} selected for your call.` : ""}
        </p>
      </div>
    </div>
  );
}
