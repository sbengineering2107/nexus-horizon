import type { ProjectRecord } from "./types";

/**
 * Government ready reckoner rates (IGR Maharashtra Annual Statement of Rates, ASR).
 *
 * The ASR gives a residential-flat rate in ₹ per sq m of BUILT-UP area for each village zone and
 * sub-zone (looked up by survey number), not by pincode. Valuation takes built-up as at least
 * 1.2 × carpet, so the comparable figure per sq ft of carpet is rate × 1.2 ÷ 10.7639.
 * Floor-level premiums on higher floors are not included.
 */
export const SQFT_PER_SQM = 10.7639;
export const BUILT_UP_PER_CARPET = 1.2;

export function rrPerSqftCarpet(ratePerSqm: number): number {
  return Math.round((ratePerSqm * BUILT_UP_PER_CARPET) / SQFT_PER_SQM);
}

type LocalityRange = { minPerSqm: number; maxPerSqm: number; year: string; source: string };

/**
 * Published residential-flat ranges for a whole locality, used only until the team enters the
 * project's exact zone rate. Add a locality only from a checked source; leave it out otherwise.
 */
export const LOCALITY_RR: Record<string, LocalityRange> = {
  baner: {
    minPerSqm: 42_760,
    maxPerSqm: 83_830,
    year: "2026-27",
    source: "Published ASR range for Baner flats (2025-26 rates, unchanged for 2026-27)",
  },
};

export type ReadyReckonerView =
  | {
      kind: "exact";
      perSqft: number;
      ratePerSqm: number;
      zone: string;
      surveyNumbers?: string;
      year: string;
      checkedOn: string;
      source: string;
      /** Asking ₹/sq ft carpet (lowest) ÷ the government rate, one decimal. */
      times: number | null;
    }
  | { kind: "range"; minPerSqft: number; maxPerSqft: number; year: string; source: string };

export function readyReckonerFor(
  p: Pick<ProjectRecord, "area" | "readyReckoner"> & { rateMin: number },
): ReadyReckonerView | null {
  const rr = p.readyReckoner;
  if (rr) {
    const perSqft = rrPerSqftCarpet(rr.ratePerSqm);
    return {
      kind: "exact",
      perSqft,
      ratePerSqm: rr.ratePerSqm,
      zone: rr.zone,
      surveyNumbers: rr.surveyNumbers,
      year: rr.year,
      checkedOn: rr.checkedOn,
      source: rr.source,
      times: p.rateMin > 0 ? Math.round((p.rateMin / perSqft) * 10) / 10 : null,
    };
  }
  const range = LOCALITY_RR[p.area];
  if (!range) return null;
  return {
    kind: "range",
    minPerSqft: rrPerSqftCarpet(range.minPerSqm),
    maxPerSqft: rrPerSqftCarpet(range.maxPerSqm),
    year: range.year,
    source: range.source,
  };
}
