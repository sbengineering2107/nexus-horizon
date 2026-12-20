import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/site.config";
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
  const { address } = siteConfig;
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
        <div className="grid gap-10 lg:grid-cols-[minmax(0,var(--nh-read))_minmax(16.25rem,19rem)] lg:justify-start lg:gap-8">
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
                .
              </p>
            </section>
          </div>

          <aside aria-label="Registration and office" className="min-w-0 space-y-4">
            <div className="rounded-2xl border border-line bg-paper p-5 lg:p-6">
              <h2 className="t-label text-slate">MahaRERA registration</h2>
              <p className="mt-2 text-[min(1.5rem,7.5vw)] leading-tight font-semibold whitespace-nowrap text-navy tabular-nums select-all">{siteConfig.maharera}</p>
              <p className="mt-2 text-sm text-slate">
                Registered real estate agent with the Maharashtra Real Estate Regulatory Authority. You can check this
                number in the agent search on the{" "}
                <a
                  href="https://maharera.maharashtra.gov.in/"
                  className="nh-link"
                  rel="noopener nofollow"
                  target="_blank"
                >
                  MahaRERA website
                </a>
                .
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-paper p-5 lg:p-6">
              <h2 className="t-label text-slate">Office</h2>
              <address className="mt-2 not-italic text-slate">
                {address.street}
                <br />
                {address.city} {address.postalCode}, {address.region}
              </address>
              <p className="mt-2">
                <a href={callHref} className="nh-link">
                  {siteConfig.phone}
                </a>
              </p>
              <a href={siteConfig.mapsUrl} target="_blank" rel="noopener" className="nh-link mt-2 inline-flex min-h-11 items-center font-semibold">
                Office directions in Google Maps
              </a>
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
