import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig, addressLine, FEES_PATH, VERIFY_PATH } from "@/site.config";
import { getServices } from "@/lib/content/services";
import { getAreas } from "@/lib/content/areas";
import { callHref, whatsappChatHref } from "@/lib/cta";
import { leadsEnabled } from "@/lib/leads/store";
import { buildMetadata } from "@/lib/seo/metadata";
import { contactPageJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { LeadForm } from "@/components/leads/lead-form";
import { Icon } from "@/components/shared/icons";

const TITLE = "Contact Nexus Horizon Advisors";
const DESCRIPTION =
  "Book a free consultation with Nexus Horizon Advisors in Bavdhan, Pune: send your requirements, WhatsApp us or call. MahaRERA-registered real estate advisors.";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us: Book a Free Property Consultation in Pune",
  description: DESCRIPTION,
  path: "/contact",
});

const MAPS = siteConfig.mapsUrl;

/**
 * Contact (redesign guide section 16): "Request a free call" because the form asks for a callback,
 * not a reserved time. About two-thirds form and one-third contact panel from 1024 px; below,
 * WhatsApp and phone sit before the form and the address after it.
 */
export default function ContactPage() {
  const enabled = leadsEnabled();
  const services = getServices().map((s) => ({ value: s.slug, label: s.title }));
  const guides = getAreas();
  const areas = guides.map((a) => ({
    name: a.name,
    nearby: a.nearby.flatMap((slug) => guides.find((g) => g.slug === slug)?.name ?? []),
  }));
  const quick = (
    <div data-testid="enquiries">
      <p className="t-h3 font-semibold text-navy">{siteConfig.enquiries.label}</p>
      <p className="mt-1 text-slate">{siteConfig.enquiries.invite}</p>
      <div className="mt-4 flex flex-wrap gap-3">
      <a href={whatsappChatHref("/contact")} target="_blank" rel="noopener" className="nh-btn nh-btn-tint min-w-0 flex-1 sm:flex-none">
        WhatsApp an advisor
      </a>
      <a href={callHref} className="nh-btn nh-btn-secondary min-w-0 flex-1 flex-wrap sm:flex-none">
        <Icon name="phone" />
        Call {siteConfig.phone}
      </a>
      </div>
    </div>
  );
  return (
    <>
      <JsonLd data={contactPageJsonLd({ title: TITLE, description: DESCRIPTION, path: "/contact" })} />
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Contact us", path: "/contact" },
        ]}
        title="Request a free call"
        lead={
          <>
            {enabled
              ? "Tell us how to reach you. A Pune advisor will call to discuss your search. Prefer to talk now? WhatsApp or call us."
              : "WhatsApp or call us and an advisor will take it from there."}{" "}
            Consultations are always free.
          </>
        }
      />

      <div className="nh-wrap nh-section">
        <div className={enabled ? "mx-auto grid max-w-(--nh-contact) gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8" : "max-w-[40rem]"}>
          <div className="min-w-0 space-y-6">
            <div className="lg:hidden">{quick}</div>
            {enabled && (
              <section aria-labelledby="form-heading" className="rounded-2xl border border-line bg-white p-5 lg:p-8">
                <h2 id="form-heading" className="t-h3">
                  Your details
                </h2>
                <p className="mt-1 text-slate">Only your name and mobile number are required.</p>
                <div className="mt-6">
                  <LeadForm formType="consultation" sourcePage="/contact" services={services} areas={areas} submitLabel="Request a free call" />
                </div>
              </section>
            )}
          </div>
          <aside aria-label="Other ways to reach us" className="min-w-0 space-y-4">
            <div className="hidden lg:block">{quick}</div>
            <div className="rounded-2xl border border-line bg-paper p-5 lg:p-6">
              <h2 className="t-label text-slate">Office</h2>
              <address className="mt-2 not-italic">
                <a href={MAPS} target="_blank" rel="noopener" className="nh-link font-semibold">
                  {addressLine()}
                  <span className="sr-only"> (view on Google Maps)</span>
                </a>
              </address>
              <p className="mt-2 text-slate">{siteConfig.enquiries.visit}</p>
              <p className="t-meta mt-3 border-t border-line pt-3 text-slate">
                MahaRERA registration no. <span className="whitespace-nowrap select-all text-navy">{siteConfig.maharera}</span>
              </p>
              <ul className="mt-1 text-[0.9375rem]">
                <li>
                  <Link href={VERIFY_PATH} className="nh-link inline-flex min-h-11 items-center">
                    Check our registration
                  </Link>
                </li>
                <li>
                  <Link href={FEES_PATH} className="nh-link inline-flex min-h-11 items-center">
                    How we are paid
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
