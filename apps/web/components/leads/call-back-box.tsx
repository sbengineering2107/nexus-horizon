import { getServices, type ServiceSlug } from "@/lib/content/services";
import { getAreaOptions } from "@/lib/content/area-options";
import { whatsappChatHref } from "@/lib/cta";
import { LeadForm } from "./lead-form";

/**
 * Inline "Request a free call" form for service pages and guides: one per page, in normal flow.
 * Asks the same questions as the contact page. With a service it is sent along (the page sets it);
 * without one the visitor can choose it under "Add property details".
 */
export function CallBackBox({ path, service, intro, heading = "Request a free call" }: { path: string; service?: ServiceSlug; intro: string; heading?: string }) {
  const services = getServices().map((s) => ({ value: s.slug, label: s.title }));
  const chosen = services.find((s) => s.value === service);
  return (
    <section id="call-back" aria-labelledby="call-back-heading" className="rounded-2xl border border-line bg-paper p-5 lg:p-6">
      <h2 id="call-back-heading" className="t-h3">
        {heading}
      </h2>
      <p className="mt-2 text-slate">{intro} Only your name and mobile number are required.</p>
      {chosen && (
        <p className="t-meta mt-2 text-slate">
          About: <span className="font-semibold text-navy">{chosen.label}</span>
        </p>
      )}
      <div className="mt-5">
        <LeadForm formType="quick" sourcePage={path} service={service} services={service ? undefined : services} areas={getAreaOptions()} compact />
      </div>
      <p className="mt-5 border-t border-line pt-4 text-sm text-slate">
        Prefer chat?{" "}
        <a href={whatsappChatHref(path)} target="_blank" rel="noopener" className="nh-link font-semibold">
          Ask on WhatsApp
        </a>
      </p>
    </section>
  );
}
