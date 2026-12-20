import { faqJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { slugify } from "@/lib/slug";

/**
 * Answer-first FAQ block with FAQPage structured data. Native details and summary: the whole
 * question row is the control (52 px minimum), several answers may stay open, and every answer
 * stays in the document without JavaScript.
 */
export function FaqList({
  faqs,
  heading = "Frequently asked questions",
  id = "faq-heading",
  jsonLd = true,
  children,
  level = 2,
}: {
  faqs: { q: string; a: string }[];
  heading?: string;
  /** Heading id; pass a unique one when a page has several lists. */
  id?: string;
  /** Set false when the page emits one combined FAQPage instead. */
  jsonLd?: boolean;
  /** Optional content between the heading and the questions. */
  children?: React.ReactNode;
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <section aria-labelledby={id}>
      {jsonLd && <JsonLd data={faqJsonLd(faqs)} />}
      <H id={id} className={level === 2 ? "t-h2" : "t-h3"}>
        {heading}
      </H>
      {children}
      <div className="mt-5 border-t border-line">
        {faqs.map((f) => (
          <details key={f.q} id={`q-${slugify(f.q, 56)}`} className="nh-faq border-b border-line">
            <summary>
              <span>{f.q}</span>
              <span aria-hidden="true" className="nh-faq-sign w-5 shrink-0 text-center text-xl leading-none text-teal" />
            </summary>
            <p className="max-w-[46rem] pb-5 text-slate">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
