/** Site navigation, in the order set by the redesign guide (section 04). */
export type NavItem = { href: string; label: string };

export const PRIMARY_NAV: NavItem[] = [
  { href: "/services", label: "Services" },
  { href: "/services/commercial", label: "Commercial" },
  { href: "/pune", label: "Pune areas" },
  { href: "/calculators", label: "Calculators" },
  { href: "/blog", label: "Buyer guides" },
  { href: "/about", label: "About us" },
];

/** Extra destinations in the compact menu. */
export const MENU_EXTRA: NavItem[] = [
  { href: "/how-we-work", label: "How we work" },
  { href: "/faq", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

/** Shown only while published projects are listed (PROJECTS_UNLISTED off and projects available). */
export const PROJECTS_NAV: NavItem = { href: "/projects", label: "New projects" };

export const CALL_LABEL = "Request a free call";

/**
 * aria-current for a nav item: "page" on an exact match, "location" when the page sits inside
 * that section. Only the most specific item is marked, so /services/commercial marks Commercial
 * and not Services.
 */
export function currentState(pathname: string, href: string, all: NavItem[]): "page" | "location" | undefined {
  if (pathname === href) return "page";
  if (!pathname.startsWith(`${href}/`)) return undefined;
  const moreSpecific = all.some((o) => o.href !== href && o.href.startsWith(`${href}/`) && (pathname === o.href || pathname.startsWith(`${o.href}/`)));
  return moreSpecific ? undefined : "location";
}
