import type { DeveloperRecord, ProjectRecord } from "@nh/db/catalog";

export type { DeveloperRecord, ProjectRecord };

/** A project's photo: a site path or https URL, with its pixel size. */
export type ProjectImage = ProjectRecord["images"][number];

export type PriceRow = ProjectRecord["prices"]["rows"][number];

/** A project from the database, plus the figures the pages derive from it. */
export type ProjectView = ProjectRecord & {
  /** Preview links only: in the import file but not published on the live site. */
  draft?: boolean;
  developerName: string;
  areaName: string;
  civicBody: "PMC" | "PCMC" | "PMRDA" | "Mixed";
  priceMin: number;
  priceMax: number;
  /** Lowest and highest ₹ per sq ft of carpet area across flat types. */
  rateMin: number;
  rateMax: number;
  bhks: number[];
  carpetMin: number;
  carpetMax: number;
  /** Months the MahaRERA completion date has moved since registration; null before we have a MahaRERA check. */
  slip: number | null;
  /** Expected possession (YYYY-MM): MahaRERA date, else the towers' earliest, else the developer's. Null if unknown. */
  possession: string | null;
  /** Latest tower possession when towers differ (for "Dec 2027 – May 2030"), else null. */
  possessionLatest: string | null;
  booked: number | null;
  densityPerAcre: number | null;
};
