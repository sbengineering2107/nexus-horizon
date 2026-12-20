import type { ServiceSlug } from "./services";

/**
 * Hub and detail-page emphasis for each service (redesign guide section 06). Every check and
 * suitability line restates wording already published on that service's own page.
 */
export const SERVICE_GUIDE: Record<
  ServiceSlug,
  { suits: string; checks: [string, string]; next: { href: string; label: string }[] }
> = {
  "new-projects": {
    suits: "Buyers who can wait for possession in exchange for a lower price and staggered payment plans.",
    checks: ["Each project verified on MahaRERA", "Pricing and payment plans compared"],
    next: [
      { href: "/blog/how-to-check-a-project-on-maharera", label: "How to check a project on MahaRERA" },
      { href: "/blog/total-cost-of-buying-a-flat-in-pune", label: "The total cost of buying a flat in Pune" },
    ],
  },
  "ready-to-move": {
    suits: "Buyers paying rent today, families relocating on a fixed date, and investors who want rent straight away.",
    checks: ["Occupancy and completion certificates", "Final price, including parking and other charges"],
    next: [{ href: "/blog/new-vs-ready-to-move-vs-resale-flat-pune", label: "New, ready-to-move or resale: which suits you?" }],
  },
  resale: {
    suits: "Buyers who want a home ready to occupy, with room to negotiate on price with the owner.",
    checks: ["Title chain, society dues and any existing loan", "Price benchmarked against comparable sales"],
    next: [{ href: "/blog/resale-flat-document-checklist-pune", label: "Resale flat document checklist" }],
  },
  commercial: {
    suits: "Businesses leasing or buying office and retail space, and investors comparing commercial assets.",
    checks: ["Lease terms such as lock-in, escalation and fit-out", "Tenant quality, lease tenure and yield"],
    next: [
      { href: "/blog/office-space-lease-terms-pune", label: "Office space lease terms in Pune" },
      { href: "/calculators/rental-yield-calculator", label: "Rental yield calculator" },
    ],
  },
};
