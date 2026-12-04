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
  /** Office coordinates, from the Google Maps pin. */
  geo: { lat: 18.51358, lng: 73.77336 } as { lat: number; lng: number } | null,
  maharera: "A031262605250", // MahaRERA agent registration no.
  /** Official social profile URLs; published as sameAs once added. */
  socials: [
    "https://www.instagram.com/nexushorizonadvisors/",
    "https://www.linkedin.com/in/nexus-horizon-advisor-28545a44a",
    "https://maps.app.goo.gl/26VY3NgoPBhVfAjTA",
  ] as string[],
  /** Google Maps pin for the office (Google Business Profile). */
  mapsUrl: "https://maps.app.goo.gl/26VY3NgoPBhVfAjTA",
  hours: "Mo-Sa 10:00-19:00",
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
  socials: readonly string[];
  mapsUrl: string;
  hours: string;
};

export type SiteConfig = typeof siteConfig;

/** Office address as one line, e.g. "Near M-Connect, Bavdhan, Pune 411021". */
export function addressLine(): string {
  const { street, city, postalCode } = siteConfig.address;
  return `${street}, ${city}${postalCode ? ` ${postalCode}` : ""}`;
}
