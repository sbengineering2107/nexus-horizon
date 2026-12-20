import Link from "next/link";
import { siteConfig } from "@/site.config";
import { callHref, consultationHref } from "@/lib/cta";
import { leadsEnabled } from "@/lib/leads/store";
import { CALL_LABEL } from "@/lib/nav";
import { Icon } from "./icons";
import { Boundary } from "./links";

/**
 * Closing prompt: request a free call (one filled action), or call directly. With lead forms on it
 * opens the contact page (or jumps to the page's own form); otherwise WhatsApp with a page message.
 */
export function CtaBand({ pagePath, heading, text, href }: { pagePath: string; heading: string; text: string; href?: string }) {
  const target = href ?? "/contact";
  return (
    <>
      <Boundary />
      <section aria-labelledby="cta-band-heading" className="nh-section">
        <div className="nh-wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-[40rem]">
              <h2 id="cta-band-heading" className="t-h2">
                {heading}
              </h2>
              <p className="mt-3 text-slate">{text}</p>
            </div>
            <div className="nh-actions">
              {leadsEnabled() ? (
                <Link href={target} data-primary-cta className="nh-btn nh-btn-primary">
                  {CALL_LABEL}
                  <Icon name={target.startsWith("#") ? "down" : "right"} />
                </Link>
              ) : (
                <a href={consultationHref(pagePath)} target="_blank" rel="noopener" data-primary-cta className="nh-btn nh-btn-primary">
                  {CALL_LABEL}
                  <Icon name="right" />
                </a>
              )}
              <a href={callHref} className="nh-btn nh-btn-secondary flex-wrap">
                <Icon name="phone" />
                Call <span className="whitespace-nowrap">{siteConfig.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
