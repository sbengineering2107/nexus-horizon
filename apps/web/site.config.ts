import { resolveSiteUrl } from "./lib/seo/site-url";

/**
 * Single source of truth for business details.
 * Optional fields left empty are simply not shown or published.
 */
export const siteConfig = {
  name: "Nexus Horizon Advisors",
  legalName: "Nexus Horizon Advisors",
  description:
    "Independent real estate advisors in Pune helping buyers choose new projects, ready-to-move homes, resale flats and commercial spaces with clarity.",
  url: resolveSiteUrl(process.env),
  phone: "+91 87884 32367",
  whatsapp: "+91 87884 32367",
  /** Add a business email when available; hidden while empty. */
  email: "",
  address: {
    street: "Near M-Connect, Bavdhan",
    locality: "Bavdhan",
    city: "Pune",
    region: "Maharashtra",
    postalCode: "411021",
    country: "IN",
  },
  /**
   * Coordinates of the visitor entrance. Null until someone has checked the pin on site: an exact
   * point is published (JSON-LD geo) only once it is confirmed. The Maps profile below still applies.
   */
  geo: null as { lat: number; lng: number } | null,
  maharera: "A031262605250", // MahaRERA agent registration no.
  /** The firm's entry in MahaRERA's agent register (opens with a CAPTCHA) and the register's own search. */
  mahareraRecordUrl: "https://maharerait.maharashtra.gov.in/agent/view/290944",
  mahareraSearchUrl: "https://www.maharera.maharashtra.gov.in/agents-search-result",
  /** Official social profile URLs; published as sameAs once added. */
  socials: [
    "https://www.instagram.com/nexushorizonadvisors/",
    "https://www.linkedin.com/in/nexus-horizon-advisor-28545a44a",
    "https://maps.app.goo.gl/26VY3NgoPBhVfAjTA",
  ] as string[],
  /** Google Maps pin for the office (Google Business Profile). */
  mapsUrl: "https://maps.app.goo.gl/26VY3NgoPBhVfAjTA",
  /**
   * When people can write to us, which is not when the office is staffed. No walk-in hours have been
   * confirmed, so none are published anywhere.
   */
  enquiries: {
    label: "Enquiries welcome 24/7",
    invite: "Send us a message with your property requirements. We’ll get back to you right away.",
    visit: "Please contact us before visiting.",
  },
} as const satisfies {
  name: string;
  legalName: string;
  description: string;
  url: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: {
    street: string;
    locality: string;
    city: "Pune";
    region: "Maharashtra";
    postalCode: string;
    country: "IN";
  };
  geo: { lat: number; lng: number } | null;
  maharera: string;
  mahareraRecordUrl: string;
  mahareraSearchUrl: string;
  socials: readonly string[];
  mapsUrl: string;
  enquiries: { label: string; invite: string; visit: string };
};

export type SiteConfig = typeof siteConfig;

/** Where a buyer can check the registration for themselves (section on the About page). */
export const VERIFY_PATH = "/about#maharera-registration";
/** How the firm is paid (section on How we work). */
export const FEES_PATH = "/how-we-work#fees";
/** How the guides are sourced and corrected (section on the About page). */
export const SOURCING_PATH = "/about#how-we-source-guides";

/** Office address as one line, e.g. "Near M-Connect, Bavdhan, Pune 411021". */
export function addressLine(): string {
  const { street, city, postalCode } = siteConfig.address;
  return `${street}, ${city}${postalCode ? ` ${postalCode}` : ""}`;
}
