import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig, addressLine, FEES_PATH } from "@/site.config";
import { getServices } from "@/lib/content/services";
import { PRINCIPLES } from "@/lib/content/company";
import { buildMetadata } from "@/lib/seo/metadata";
import { aboutPageJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { CtaBand } from "@/components/shared/cta-band";
import { callHref } from "@/lib/cta";

const TITLE = "About Nexus Horizon Advisors";
const DESCRIPTION =
  "A MahaRERA-registered real estate advisory in Bavdhan, Pune, helping buyers with new projects, ready-to-move homes, resale flats and commercial space.";

export const metadata: Metadata = buildMetadata({
  title: "About Us: MahaRERA-Registered Real Estate Advisors in Pune",
  description: DESCRIPTION,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutPageJsonLd({ title: TITLE, description: DESCRIPTION, path: "/about" })} />
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "About us", path: "/about" },
        ]}
        title={TITLE}
        lead="We are a Pune real estate advisory based in Bavdhan. We help people buy new projects, ready-to-move homes and resale flats, and help businesses find office and commercial space, with the checks and numbers done before anyone asks you to commit."
      />

      <div className="nh-wrap nh-section">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(16.25rem,19rem)] lg:gap-8">
          <div className="min-w-0">
            <section aria-labelledby="what-we-do">
              <h2 id="what-we-do" className="t-h2">
                What we do
              </h2>
              <p className="mt-4">
                Buying property in Pune means comparing projects, localities and paperwork that change fast. We do that
                legwork with you, across four kinds of purchase:
              </p>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {getServices().map((s) => (
                  <li key={s.slug} className="py-4">
                    <Link href={`/services/${s.slug}`} className="nh-link text-lg font-semibold">
                      {s.title}
                    </Link>
                    <p className="mt-1 text-slate">{s.summary}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="principles" className="mt-12">
              <h2 id="principles" className="t-h2">
                What we stand for
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 [&>*]:min-w-0 [overflow-wrap:anywhere]">
                {PRINCIPLES.map((p) => (
                  <div key={p.title} className="nh-card">
                    <h3 className="t-h3">{p.title}</h3>
                    <p className="mt-2 text-slate">{p.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="where" className="mt-12">
              <h2 id="where" className="t-h2">
                Where we work
              </h2>
              <p className="mt-4">
                Across West and East Pune, from Baner, Bavdhan and Hinjewadi to Kharadi, Viman Nagar and Hadapsar. Our{" "}
                <Link href="/pune" className="nh-link font-semibold">
                  area guides
                </Link>{" "}
                cover 28 micro-markets, and our{" "}
                <Link href="/blog" className="nh-link font-semibold">
                  property guides
                </Link>{" "}
                explain the checks, costs and loans behind a purchase.
              </p>
              <p className="mt-4">
                To see how an engagement runs from first call to registration, read{" "}
                <Link href="/how-we-work" className="nh-link font-semibold">
                  how we work
                </Link>
                , and{" "}
                <Link href={FEES_PATH} className="nh-link font-semibold">
                  how we are paid
                </Link>
                .
              </p>
            </section>

            <section id="how-we-source-guides" aria-labelledby="sourcing-heading" className="mt-12">
              <h2 id="sourcing-heading" className="t-h2">
                How we source our guides
              </h2>
              <p className="mt-4">
                Our{" "}
                <Link href="/blog" className="nh-link font-semibold">
                  property guides
                </Link>{" "}
                are written by the Nexus Horizon team. Each one lists its official sources at the end. Where
                it also relies on other material, that goes in a separate group:
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-gold-deep">
                <li>
                  <strong>Official sources:</strong>{" "}
                  laws, regulators, government departments, metro operators, and
                  banks&apos; own pages about their own products.
                </li>
                <li>
                  <strong>Other references:</strong> property portals, market research, news reports and commentary. We say
                  what each one supports. They are not government sources.
                </li>
              </ul>
              <h3 className="t-h3 mt-8">Reading prices and dates</h3>
              <p className="mt-3">
                Portal figures are asking prices on current listings, and they change often. Research averages are
                estimates for a stated quarter. Neither is the price a particular flat sold for. Rates on carpet area and
                on built-up area can&apos;t be compared directly. Each guide shows when it was last updated, and the
                other references show when we last checked the links.
              </p>
              <h3 className="t-h3 mt-8">Found something wrong?</h3>
              <p className="mt-3">
                <Link href="/contact" className="nh-link font-semibold">
                  Send us a message
                </Link>{" "}
                with the guide&apos;s web address, the line in question and, if you have one, a better source.
              </p>
            </section>
          </div>

          <aside aria-label="Registration and office" className="min-w-0 space-y-4">
            <section
              id="maharera-registration"
              aria-labelledby="maharera-heading"
              className="rounded-2xl border border-line bg-paper p-5 lg:p-6"
            >
              <h2 id="maharera-heading" className="t-label text-slate">
                Check our MahaRERA agent registration
              </h2>
              <p className="mt-2 text-[min(1.5rem,7.5vw)] leading-tight font-semibold whitespace-nowrap text-navy tabular-nums select-all">{siteConfig.maharera}</p>
              <p className="mt-2 text-sm text-slate">
                Search for this number in the registered agents directory on the MahaRERA website. The detailed record may
                ask you to complete a CAPTCHA.
              </p>
              <ul className="mt-2">
                <li>
                  <a href={siteConfig.mahareraSearchUrl} className="nh-link inline-flex min-h-11 items-center font-semibold" rel="noopener nofollow" target="_blank">
                    Search the register
                  </a>
                </li>
                <li>
                  <a href={siteConfig.mahareraRecordUrl} className="nh-link inline-flex min-h-11 items-center font-semibold" rel="noopener nofollow" target="_blank">
                    View agent record
                  </a>
                </li>
              </ul>
            </section>
            <div className="rounded-2xl border border-line bg-paper p-5 lg:p-6">
              <h2 className="t-label text-slate">{siteConfig.enquiries.label}</h2>
              <p className="mt-2 text-slate">{siteConfig.enquiries.invite}</p>
              <p className="mt-2 flex flex-wrap gap-x-5">
                <Link href="/contact" className="nh-link inline-flex min-h-11 items-center font-semibold">
                  Send an enquiry
                </Link>
                <a href={callHref} className="nh-link inline-flex min-h-11 items-center font-semibold">
                  {siteConfig.phone}
                </a>
              </p>
              <address className="mt-3 border-t border-line pt-3 not-italic">
                <a href={siteConfig.mapsUrl} target="_blank" rel="noopener" className="nh-link">
                  {addressLine()}
                  <span className="sr-only"> (view on Google Maps)</span>
                </a>
              </address>
              <p className="mt-2 text-slate">{siteConfig.enquiries.visit}</p>
            </div>
          </aside>
        </div>
      </div>
      <CtaBand
        pagePath="/about"
        heading="Talk to us about your purchase"
        text="Consultations are always free, on WhatsApp, a call or in person."
      />
    </>
  );
}
