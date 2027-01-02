import Link from "next/link";
import { siteConfig, addressLine } from "@/site.config";
import { getServices } from "@/lib/content/services";
import { getTools, type ToolSlug } from "@/lib/content/tools";
import { getArea } from "@/lib/content/areas";
import { CATEGORIES } from "@/lib/content/blog";
import { callHref } from "@/lib/cta";
import { WhatsAppLink } from "@/components/contact/whatsapp-link";
import { SocialLinks } from "./social-links";
import { LogoBadge } from "./logo";

/** Footer labels for calculators: the page titles are long for a link list. */
const TOOL_LABEL: Record<ToolSlug, string> = {
  "loan-eligibility-calculator": "Loan eligibility",
  "home-loan-calculator": "Home loan planner",
  "emi-calculator": "EMI calculator",
  "loan-transfer-calculator": "Balance transfer",
  "stamp-duty-calculator": "Stamp duty",
  "rental-yield-calculator": "Rental yield",
};

const AREAS = { "West Pune": ["baner", "wakad", "hinjewadi", "kothrud"], "East Pune": ["kharadi", "viman-nagar", "hadapsar", "wagholi"] };

const COMPANY = [
  { href: "/about", label: "About us" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/faq", label: "FAQs" },
  { href: "/contact", label: "Contact us" },
];

const linkClass =
  "inline-flex min-h-8 max-w-full items-center py-1 [overflow-wrap:anywhere] text-[0.9375rem] text-white/85 underline-offset-[3px] transition-colors duration-150 hover:text-white hover:underline";

type Links = { href: string; label: string }[];

/**
 * A titled link group. Tablets and wider show it open; phones get an expandable group.
 * Both are ordinary links; only one copy is displayed at a time.
 */
function Group({ title, links, children }: { title: string; links: Links; children?: React.ReactNode }) {
  const list = (
    <ul className="mt-2 space-y-0.5">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className={linkClass}>
            {l.label}
          </Link>
        </li>
      ))}
      {children}
    </ul>
  );
  return (
    <>
      <nav aria-label={title} className="hidden md:block">
        <h2 className="t-label text-gold">{title}</h2>
        {list}
      </nav>
      <details className="group border-b border-white/15 md:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-white [&::-webkit-details-marker]:hidden">
          {title}
          <span aria-hidden="true" className="text-xl leading-none text-gold group-open:hidden">
            +
          </span>
          <span aria-hidden="true" className="hidden text-xl leading-none text-gold group-open:inline">
            −
          </span>
        </summary>
        <nav aria-label={title} className="pb-4">
          {list}
        </nav>
      </details>
    </>
  );
}

const icon = (d: string, fill = false) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const rowClass =
  "flex min-h-12 items-center gap-3 rounded-md py-2 text-white/90 transition-colors duration-150 hover:text-white [&_.v]:underline-offset-[3px] hover:[&_.v]:underline";

export function SiteFooter() {
  const services = getServices().map((s) => ({ href: `/services/${s.slug}`, label: s.title }));
  const tools = [...getTools().map((t) => ({ href: `/calculators/${t.slug}`, label: TOOL_LABEL[t.slug] })), { href: "/calculators", label: "All calculators" }];
  const guides = [...CATEGORIES.map((c) => ({ href: `/blog/category/${c.id}`, label: c.name })), { href: "/blog", label: "All guides" }];
  return (
    <footer data-site-footer className="nh-dark mt-auto bg-navy text-white">
      <div className="nh-wrap nh-section">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-12">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <LogoBadge className="h-11 w-11" />
              <p className="text-xl font-semibold">{siteConfig.name}</p>
            </div>
            <p className="mt-3 text-[0.9375rem] text-white/80">{siteConfig.description}</p>
            <ul aria-label="Contact" className="mt-5">
              <li>
                <a href={callHref} className={rowClass}>
                  <span className="text-gold">{icon("M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2")}</span>
                  <span>
                    <span className="block text-sm text-white/70">Call us</span>
                    <span className="v block font-semibold">{siteConfig.phone}</span>
                  </span>
                </a>
              </li>
              <li>
                <WhatsAppLink className={rowClass}>
                  <span className="text-gold">
                    {icon(
                      "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2m0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2",
                      true,
                    )}
                  </span>
                  <span>
                    <span className="block text-sm text-white/70">WhatsApp</span>
                    <span className="v block font-semibold">Chat with an advisor</span>
                  </span>
                </WhatsAppLink>
              </li>
              <li>
                <a href={siteConfig.mapsUrl} target="_blank" rel="noopener" className={rowClass}>
                  <span className="text-gold">{icon("M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6")}</span>
                  <address className="not-italic">
                    <span className="block text-sm text-white/70">View on Google Maps</span>
                    <span className="v block font-semibold">{addressLine()}</span>
                  </address>
                </a>
              </li>
              {siteConfig.email && (
                <li>
                  <a href={`mailto:${siteConfig.email}`} className={rowClass}>
                    <span className="text-gold">{icon("M4 6h16v12H4zM4 7l8 6 8-6")}</span>
                    <span>
                      <span className="block text-sm text-white/70">Email</span>
                      <span className="v block font-semibold">{siteConfig.email}</span>
                    </span>
                  </a>
                </li>
              )}
            </ul>
            <p data-testid="footer-enquiries" className="mt-3 text-[0.9375rem] text-white/80">
              {siteConfig.enquiries.label}. {siteConfig.enquiries.visit}
            </p>
            <SocialLinks />
          </div>

          <div className="grid gap-x-8 md:grid-cols-2 md:gap-y-10 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-x-6">
            <div className="md:space-y-10">
              <Group title="Services" links={services} />
              <Group title="Company" links={COMPANY} />
            </div>
            <Group title="Calculators" links={tools} />
            <Group title="Guides" links={guides} />
            <Group title="Pune areas" links={[]}>
              {Object.entries(AREAS).map(([zone, slugs]) => (
                <li key={zone} className="pb-2">
                  <p className="pt-1 text-sm text-white/65">{zone}</p>
                  <ul>
                    {slugs.map((slug) => {
                      const a = getArea(slug);
                      return a ? (
                        <li key={slug}>
                          <Link href={`/pune/${slug}`} className={linkClass}>
                            {a.name}
                          </Link>
                        </li>
                      ) : null;
                    })}
                  </ul>
                </li>
              ))}
              <li>
                <Link href="/pune" className={linkClass}>
                  All 28 areas
                </Link>
              </li>
            </Group>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="nh-wrap flex flex-col gap-3 py-6 text-sm text-white/75 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <p data-testid="maharera" className="font-semibold text-white/90">
            MahaRERA registration no. <span className="whitespace-nowrap select-all">{siteConfig.maharera}</span>
          </p>
          <p>Images are illustrative and do not show specific projects.</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/privacy-policy" className="inline-flex min-h-8 items-center underline underline-offset-[3px] hover:text-white">
              Privacy policy
            </Link>
            <Link href="/terms" className="inline-flex min-h-8 items-center underline underline-offset-[3px] hover:text-white">
              Terms and disclaimer
            </Link>
            <span>
              © {new Date().getFullYear()} {siteConfig.legalName}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
