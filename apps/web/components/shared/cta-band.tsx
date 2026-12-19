import Link from "next/link";
import { siteConfig } from "@/site.config";
import { callHref, consultationHref } from "@/lib/cta";
import { leadsEnabled } from "@/lib/leads/store";
import { CALL_LABEL } from "@/lib/nav";

/**
 * Closing prompt on hub pages: request a free call, or phone. With lead forms on it opens the
 * contact page; otherwise WhatsApp with a message written for this page.
 */
export function CtaBand({ pagePath, heading, text, href }: { pagePath: string; heading: string; text: string; href?: string }) {
  const target = href ?? "/contact";
  return (
    <section aria-labelledby="cta-band-heading" className="border-t border-line bg-paper">
      <div className="nh-wrap nh-section">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-[40rem]">
            <h2 id="cta-band-heading" className="t-h2">
              {heading}
            </h2>
            <p className="mt-3 text-slate">{text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {leadsEnabled() ? (
              <Link href={target} data-primary-cta className="nh-btn nh-btn-primary">
                {CALL_LABEL}
              </Link>
            ) : (
              <a href={consultationHref(pagePath)} target="_blank" rel="noopener" data-primary-cta className="nh-btn nh-btn-primary">
                {CALL_LABEL}
              </a>
            )}
            <a href={callHref} className="nh-btn nh-btn-secondary flex-wrap">
              Call <span className="whitespace-nowrap">{siteConfig.phone}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
