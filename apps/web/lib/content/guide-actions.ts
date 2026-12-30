/** Tinted action labels that name each guide's destination (redesign guide v2, sections 04A and 08). */
export const GUIDE_ACTION: Record<string, string> = {
  "buy-a-flat-in-pune-now-or-wait": "Decide whether to buy or wait",
  "cheap-fast-or-good-flat-pune": "See which two you can get",
  "new-vs-ready-to-move-vs-resale-flat-pune": "Compare the three buying routes",
  "how-to-check-a-project-on-maharera": "Read the MahaRERA guide",
  "resale-flat-document-checklist-pune": "View the resale checklist",
  "how-to-improve-home-loan-eligibility": "Read the eligibility guide",
  "total-cost-of-buying-a-flat-in-pune": "Read the cost guide",
  "baner-vs-wakad": "Compare Baner and Wakad",
  "hinjewadi-vs-kharadi-for-it-professionals": "Compare Hinjewadi and Kharadi",
  "office-space-lease-terms-pune": "Read the lease guide",
  "rental-yield-in-pune": "Read the rental yield guide",
};

export const guideAction = (slug: string) => GUIDE_ACTION[slug] ?? "Read the guide";
