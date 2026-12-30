/** Each guide's closing next step (redesign guide sections 10 and 11). */
export const ARTICLE_NEXT: Record<string, { label: string; links: { href: string; text: string }[] }> = {
  "new-vs-ready-to-move-vs-resale-flat-pune": { label: "Compare services", links: [{ href: "/services", text: "Compare our four services" }] },
  "buy-a-flat-in-pune-now-or-wait": { label: "See how we shortlist", links: [{ href: "/how-we-work", text: "How we work with buyers" }] },
  "cheap-fast-or-good-flat-pune": { label: "Compare the three routes", links: [{ href: "/blog/new-vs-ready-to-move-vs-resale-flat-pune", text: "Under-construction, ready-to-move or resale" }] },
  "how-to-check-a-project-on-maharera": { label: "Discuss a new project", links: [{ href: "/services/new-projects", text: "New Project Advisory" }] },
  "resale-flat-document-checklist-pune": { label: "Review the resale process", links: [{ href: "/services/resale", text: "Resale & Secondary Market" }] },
  "how-to-improve-home-loan-eligibility": {
    label: "Estimate eligibility",
    links: [{ href: "/calculators/loan-eligibility-calculator", text: "Home Loan Eligibility Calculator" }],
  },
  "total-cost-of-buying-a-flat-in-pune": { label: "Estimate stamp duty", links: [{ href: "/calculators/stamp-duty-calculator", text: "Stamp duty calculator" }] },
  "baner-vs-wakad": {
    label: "Explore Baner and Wakad",
    links: [
      { href: "/pune/baner", text: "Baner area guide" },
      { href: "/pune/wakad", text: "Wakad area guide" },
    ],
  },
  "hinjewadi-vs-kharadi-for-it-professionals": {
    label: "Explore both employment hubs",
    links: [
      { href: "/pune/hinjewadi", text: "Hinjewadi area guide" },
      { href: "/pune/kharadi", text: "Kharadi area guide" },
    ],
  },
  "office-space-lease-terms-pune": { label: "Discuss office space", links: [{ href: "/services/commercial", text: "Commercial & Office Spaces" }] },
  "rental-yield-in-pune": { label: "Calculate rental yield", links: [{ href: "/calculators/rental-yield-calculator", text: "Rental yield calculator" }] },
};

/** Intro line for the inline callback form, written for the guide's reader. */
export const ARTICLE_FORM_INTRO: Record<string, string> = {
  "buy-a-flat-in-pune-now-or-wait": "Tell us which flat you liked and what is holding you back. Consultations are always free, with no obligation to buy.",
  "cheap-fast-or-good-flat-pune": "Not sure which two to pick? Tell an advisor your budget and move-in date. Consultations are always free.",
  "office-space-lease-terms-pune": "Looking for office space in Pune? An advisor can walk you through the terms before you sign.",
  "rental-yield-in-pune": "Weighing a flat as an investment? An advisor can check the numbers for a specific property.",
};
