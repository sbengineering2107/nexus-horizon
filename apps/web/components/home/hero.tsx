import Image from "next/image";
import Link from "next/link";
import heroArt from "@/assets/images/pune-hero-illustration.png";
import { siteConfig } from "@/site.config";
import { leadsEnabled } from "@/lib/leads/store";
import { consultationHref } from "@/lib/cta";
import { CALL_LABEL } from "@/lib/nav";

/**
 * Warm split hero (redesign guide section 05): copy left, illustration right from 1024 px
 * (about 47 / 53), stacked below with copy, actions, then the full 3:2 artwork. Natural height.
 * The artwork is an imaginary scene, decorative only: empty alt text and no text over it.
 */
export function Hero() {
  return (
    <section data-hero aria-labelledby="hero-heading" className="bg-paper">
      <div className="nh-wrap grid items-center gap-8 py-10 md:py-12 lg:grid-cols-[47fr_53fr] lg:gap-8 lg:py-12">
        <div className="min-w-0">
          <p className="t-label flex items-center gap-3 text-teal">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            Pune real estate advisors
          </p>
          <h1 id="hero-heading" className="t-home mt-4 max-w-[34rem]">
            Which Pune homes are worth a visit?
          </h1>
          <p className="t-lead mt-4 max-w-[32rem]">
            Your advisor compares 3–5 homes by cost, checks the paperwork and joins you on site visits.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
            {leadsEnabled() ? (
              <Link href="/contact" data-primary-cta data-testid="hero-enquiry" className="nh-btn nh-btn-primary">
                {CALL_LABEL}
              </Link>
            ) : (
              <a href={consultationHref("/")} target="_blank" rel="noopener" data-primary-cta data-testid="hero-enquiry" className="nh-btn nh-btn-primary">
                {CALL_LABEL}
              </a>
            )}
            <a href="#sample-shortlist" className="nh-link inline-flex min-h-11 items-center font-semibold">
              See a sample shortlist <span aria-hidden="true">&nbsp;→</span>
            </a>
          </div>
          <p className="t-meta mt-4 text-slate">20-minute consultation · No obligation</p>
        </div>
        <div className="mx-auto w-full max-w-[600px] lg:max-w-none">
          <Image
            src={heroArt}
            alt=""
            preload
            fetchPriority="high"
            loading="eager"
            quality={70}
            sizes="(min-width: 1280px) 636px, (min-width: 1024px) 53vw, (min-width: 640px) 600px, 100vw"
            className="h-auto w-full rounded-lg"
          />
        </div>
      </div>
      <TrustStrip />
    </section>
  );
}

/** Dark trust strip under the hero. Stacks below 768 px; the registration number stays selectable and unbroken. */
function TrustStrip() {
  return (
    <div className="bg-navy text-white">
      <ul aria-label="Why you can trust us" className="nh-wrap grid gap-1 py-4 text-center text-[0.9375rem] font-semibold md:grid-cols-3 md:gap-0 md:divide-x md:divide-gold/60 md:py-5">
        <li className="md:px-4">
          MahaRERA <span className="whitespace-nowrap select-all">{siteConfig.maharera}</span>
        </li>
        <li className="md:px-4">Based in Bavdhan, Pune</li>
        <li className="md:px-4">One advisor through registration</li>
      </ul>
    </div>
  );
}
