/**
 * Fictional two-home example for the home page (redesign guide section 05). Illustrative only:
 * no properties are being advertised, and these values are never passed to forms or calculators.
 * Every displayed total and difference is derived from this one object.
 */
export type SampleHome = {
  name: string;
  /** Amounts in lakh rupees. */
  quote: number;
  purchaseCharges: number;
  repairs: number;
  carpetSqFt: number;
  moveInWeeks: number;
};

export const SAMPLE_SHORTLIST: { config: string; region: string; homes: [SampleHome, SampleHome] } = {
  config: "2 BHK",
  region: "West Pune",
  homes: [
    { name: "Home A", quote: 87, purchaseCharges: 6, repairs: 3, carpetSqFt: 805, moveInWeeks: 8 },
    { name: "Home B", quote: 89, purchaseCharges: 5, repairs: 1, carpetSqFt: 760, moveInWeeks: 3 },
  ],
};

export const additionalCosts = (h: SampleHome) => h.purchaseCharges + h.repairs;
export const estimatedTotal = (h: SampleHome) => h.quote + additionalCosts(h);
export const lakh = (n: number) => `₹${n.toLocaleString("en-IN")} lakh`;

/** The comparison note: which home costs less in total, by how much, and the space traded for it. */
export function sampleComparison() {
  const [a, b] = SAMPLE_SHORTLIST.homes;
  const cheaper = estimatedTotal(a) <= estimatedTotal(b) ? a : b;
  const dearer = cheaper === a ? b : a;
  return {
    cheaper,
    dearer,
    saving: estimatedTotal(dearer) - estimatedTotal(cheaper),
    quoteGap: dearer.quote - cheaper.quote,
    spaceGap: dearer.carpetSqFt - cheaper.carpetSqFt,
  };
}
