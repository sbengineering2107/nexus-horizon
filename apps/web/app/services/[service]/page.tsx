import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { FEES_PATH } from "@/site.config";
import { getService, getServices } from "@/lib/content/services";
import { SERVICE_GUIDE } from "@/lib/content/service-guide";
import { MdxContent } from "@/lib/content/mdx-content";
import { buildMetadata } from "@/lib/seo/metadata";
import { serviceJsonLd } from "@/lib/seo/jsonld";
import { consultationHref, whatsappChatHref } from "@/lib/cta";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { FaqList } from "@/components/shared/faq-list";
import { CtaBand } from "@/components/shared/cta-band";
import { postsRelatedTo } from "@/lib/content/blog";
import { RelatedGuides } from "@/components/blog/related-guides";
import { CallBackBox } from "@/components/leads/call-back-box";
import { leadsEnabled } from "@/lib/leads/store";
import { CALL_LABEL } from "@/lib/nav";
import { Icon } from "@/components/shared/icons";
import { RouteLink } from "@/components/shared/links";

type Props = { params: Promise<{ service: string }> };

/**
 * true, not false: with false, refreshing pages on demand (after a project import or publish) turns
 * these pre-built pages into 404s. Unknown slugs still get notFound() below.
 */
export const dynamicParams = true;

export function generateStaticParams() {
  return getServices().map((s) => ({ service: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).service);
  if (!service) return {};
  return buildMetadata({
    title: service.seoTitle,
    description: service.seoDescription,
    path: `/services/${service.slug}`,
  });
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * Service detail (redesign guide section 06): breadcrumb, service H1, short introduction and a
 * callback anchor; then the service's own copy (who it suits, what we check, process), its FAQs,
 * one inline short form with WhatsApp, guides and sibling services. Main column up to 760 px with
 * a 260–304 px related-links rail from 1024 px; on phones the rail follows the form.
 */
export default async function ServicePage({ params }: Props) {
  const service = getService((await params).service);
  if (!service) notFound();
  const path = `/services/${service.slug}`;
  const others = getServices().filter((s) => s.slug !== service.slug);
  const guide = SERVICE_GUIDE[service.slug];
  const forms = leadsEnabled();

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path },
        ]}
        title={`${service.title} in Pune`}
        lead={service.summary}
      >
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {forms ? (
            <a href="#call-back" data-primary-cta className="nh-btn nh-btn-primary">
              {CALL_LABEL}
              <Icon name="down" />
            </a>
          ) : (
            <a href={consultationHref(path)} target="_blank" rel="noopener" data-primary-cta className="nh-btn nh-btn-primary">
              {CALL_LABEL}
              <Icon name="right" />
            </a>
          )}
          <p className="t-meta text-slate">
            Last updated <time dateTime={service.updated}>{dateFmt.format(new Date(service.updated))}</time>
          </p>
        </div>
      </PageHeader>

      <div className="nh-wrap nh-section">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(16.25rem,19rem)] lg:gap-8">
          <div className="min-w-0">
            <div className="prose-nh">
              <MdxContent code={service.body} />
            </div>

            <section aria-labelledby="checks-heading" className="nh-notice mt-8">
              <h2 id="checks-heading" className="t-h3">
                What we check for you
              </h2>
              <ul className="mt-3 space-y-2">
                {guide.checks.map((c) => (
                  <li key={c} className="flex gap-2">
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-teal" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-semibold text-navy">Read next</p>
              <ul className="mt-2 flex flex-col items-start gap-2">
                {guide.next.map((n) => (
                  <li key={n.href} className="max-w-full">
                    <RouteLink href={n.href}>{n.label}</RouteLink>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-12">
              <FaqList faqs={service.faqs} />
              <p className="mt-4 text-slate">
                Who pays us, and when?{" "}
                <Link href={FEES_PATH} className="nh-link font-semibold">
                  See how we are paid
                </Link>
                .
              </p>
            </div>

            <div className="mt-12">
              {forms ? (
                <CallBackBox path={path} service={service.slug} intro={`Free, no obligation. An advisor will call you about ${service.title}.`} />
              ) : (
                <section id="call-back" aria-labelledby="call-back-heading" className="rounded-2xl border border-line bg-paper p-5 lg:p-6">
                  <h2 id="call-back-heading" className="t-h3">
                    Talk to an advisor
                  </h2>
                  <p className="mt-2 text-slate">Consultations are always free, on WhatsApp or a call.</p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <a href={consultationHref(path)} target="_blank" rel="noopener" className="nh-btn nh-btn-primary">
                      {CALL_LABEL}
                    </a>
                    <a href={whatsappChatHref(path)} target="_blank" rel="noopener" className="nh-btn nh-btn-tint">
                      Ask on WhatsApp
                    </a>
                  </div>
                </section>
              )}
            </div>
          </div>

          <aside aria-label="Related" className="min-w-0 space-y-8 lg:border-l lg:border-line lg:pl-8">
            <RelatedGuides posts={postsRelatedTo({ service: service.slug })} />
            <nav aria-label="Other services">
              <h2 className="t-label text-slate">Other services</h2>
              <ul className="mt-3 space-y-2">
                {others.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="nh-link">
                      {s.title}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/services" className="nh-link text-sm font-semibold">
                    Compare all services
                  </Link>
                </li>
              </ul>
            </nav>
          </aside>
        </div>
      </div>
      <CtaBand
        pagePath={path}
        href={forms ? "#call-back" : undefined}
        heading={`Ready to talk about ${service.title.toLowerCase()}?`}
        text="Share your budget and preferred areas. We'll come back with an honest first view."
      />
    </>
  );
}
