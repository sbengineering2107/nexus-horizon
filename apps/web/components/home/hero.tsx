import Image from "next/image";
import Link from "next/link";
import heroArt from "@/assets/images/pune-hero-illustration.png";
import { siteConfig, VERIFY_PATH } from "@/site.config";
import { leadsEnabled } from "@/lib/leads/store";
import { consultationHref } from "@/lib/cta";
import { CALL_LABEL } from "@/lib/nav";
import { Icon, type IconName } from "@/components/shared/icons";

/**
 * Full-width split hero (full-width addendum V3, overriding v2 section 05). The warm band runs edge
 * to edge. From 1024 px the inner grid is copy 47 / art 53 after a 32 px gap; the copy aligns with
 * every other heading and the artwork runs through the right margin, flush to the top, right and
 * bottom of the band, cropped around the sun and towers. The copy sets the band's height. Below
 * 1024 px: copy, actions, then the full 3:2 artwork (centred up to 600 px on tablets, edge to edge
 * on phones). Imaginary scene: decorative, empty alt, no text over it, no frame.
 */
export function Hero() {
  return (
    <>
      <section data-hero aria-labelledby="hero-heading" className="nh-hero bg-paper">
        <div className="nh-hero-grid">
          <div className="nh-hero-copy">
            <p className="t-label flex items-center gap-3 text-teal">
              <span aria-hidden="true" className="h-px w-8 shrink-0 bg-gold" />
              Pune real estate advisors
            </p>
            <h1 id="hero-heading" className="t-home mt-4">
              Which Pune homes are worth a visit?
            </h1>
            <p className="t-lead mt-4 max-w-[32rem]">
              We shortlist 3–5 homes, compare the full cost, check the paperwork and join you on site visits.
            </p>
            <div className="nh-actions mt-7">
              {leadsEnabled() ? (
                <Link href="/contact" data-primary-cta data-testid="hero-enquiry" className="nh-btn nh-btn-primary">
                  {CALL_LABEL}
                  <Icon name="right" />
                </Link>
              ) : (
                <a href={consultationHref("/")} target="_blank" rel="noopener" data-primary-cta data-testid="hero-enquiry" className="nh-btn nh-btn-primary">
                  {CALL_LABEL}
                  <Icon name="right" />
                </a>
              )}
              <a href="#sample-shortlist" className="nh-btn nh-btn-secondary">
                View sample shortlist
                <Icon name="down" />
              </a>
            </div>
            <p className="t-meta mt-4 text-slate">20-minute consultation · No obligation</p>
          </div>
          <Image
            src={heroArt}
            alt=""
            preload
            fetchPriority="high"
            loading="eager"
            quality={70}
            sizes="(min-width: 1024px) 52vw, (min-width: 768px) 600px, 100vw"
            className="nh-hero-art"
          />
        </div>
      </section>
      <TrustRow />
    </>
  );
}

const TRUST: { icon: IconName; title: React.ReactNode; detail: string; link?: { href: string; label: string } }[] = [
  {
    icon: "shield",
    title: "MahaRERA registered",
    detail: siteConfig.maharera,
    link: { href: VERIFY_PATH, label: "Check our registration" },
  },
  { icon: "pin", title: "Based in Bavdhan", detail: "Serving Pune buyers" },
  { icon: "person", title: "One advisor", detail: "From first call to registration" },
];

/** White trust row under the hero; stacks below 768 px. The registration number stays selectable and unbroken. */
function TrustRow() {
  return (
    <div className="bg-white">
      <ul aria-label="Why you can trust us" className="nh-wrap grid gap-5 py-6 md:grid-cols-3 md:gap-0 md:py-[27px]">
        {TRUST.map((t, i) => (
          <li key={t.detail} className={`flex items-start gap-3 ${i > 0 ? "md:border-l md:border-line md:pl-8" : ""} md:pr-4`}>
            <Icon name={t.icon} size={24} className="mt-0.5 text-teal" />
            <p>
              <span className="block font-semibold text-navy">{t.title}</span>
              <span className={`block text-[0.9375rem] text-slate ${i === 0 ? "whitespace-nowrap select-all" : ""}`}>{t.detail}</span>
              {t.link && (
                <Link href={t.link.href} className="nh-link inline-flex min-h-8 items-center text-[0.9375rem]">
                  {t.link.label}
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
