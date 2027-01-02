import type { Metadata } from "next";
import Link from "next/link";
import { FEES_PATH, VERIFY_PATH } from "@/site.config";
import { getServices } from "@/lib/content/services";
import { GENERAL_FAQS } from "@/lib/content/company";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { FaqDeepLink } from "@/components/shared/faq-deep-link";
import { FaqList } from "@/components/shared/faq-list";
import { CtaBand } from "@/components/shared/cta-band";

export const metadata: Metadata = buildMetadata({
  title: "FAQs: Buying Property in Pune with Nexus Horizon",
  description:
    "Answers on working with Nexus Horizon Advisors and on buying new projects, ready-to-move homes, resale flats and commercial space in Pune.",
  path: "/faq",
});

/** 18 questions in five groups, with anchor links to each group and native expandable answers. */
export default function FaqPage() {
  const services = getServices();
  const all = [...GENERAL_FAQS, ...services.flatMap((s) => s.faqs)];
  const topics = [{ id: "general", title: "Working with us" }, ...services.map((s) => ({ id: s.slug, title: s.title }))];
  return (
    <>
      <JsonLd data={faqJsonLd(all)} />
      <FaqDeepLink />
      <PageHeader
        warm
        crumbs={[
          { name: "Home", path: "/" },
          { name: "FAQs", path: "/faq" },
        ]}
        title="Frequently asked questions"
        lead={
          <>
            About working with us, and about each kind of purchase. For costs, loans and area comparisons, see our{" "}
            <Link href="/blog" className="nh-link">
              property guides
            </Link>
            .
          </>
        }
      >
        <nav aria-label="FAQ topics" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <li key={t.id}>
                <a href={`#faq-${t.id}`} className="nh-chip">
                  {t.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>
      <div className="nh-wrap nh-section">
        <div className="max-w-(--nh-read) space-y-14">
          <FaqList faqs={GENERAL_FAQS} heading="Working with us" id="faq-general" jsonLd={false}>
            <p className="mt-2 text-slate">
              <Link href={FEES_PATH} className="nh-link">
                How we are paid
              </Link>{" "}
              ·{" "}
              <Link href={VERIFY_PATH} className="nh-link">
                Check our registration
              </Link>
            </p>
          </FaqList>
          {services.map((s) => (
            <FaqList key={s.slug} faqs={s.faqs} heading={s.title} id={`faq-${s.slug}`} jsonLd={false}>
              <p className="mt-2 text-slate">
                {s.summary}{" "}
                <Link href={`/services/${s.slug}`} className="nh-link">
                  More on {s.title.toLowerCase()}
                </Link>
              </p>
            </FaqList>
          ))}
        </div>
      </div>
      <CtaBand
        pagePath="/faq"
        heading="Didn't find your question?"
        text="Ask us directly. Consultations are always free, on WhatsApp, a call or in person."
      />
    </>
  );
}
