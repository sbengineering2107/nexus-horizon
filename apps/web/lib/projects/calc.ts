import { calculateStampDuty, type Buyer } from "@/lib/calculators/stamp-duty";
import type { CivicBody } from "@/lib/content/areas";

export type ProjectStatus = "pre-launch" | "new-launch" | "under-construction" | "ready";

/** ₹ per sq ft of RERA carpet area, the only rate that compares fairly across projects. */
export function carpetRate(price: number, carpetSqft: number): number | null {
  if (!(price > 0) || !(carpetSqft > 0)) return null;
  return Math.round(price / carpetSqft);
}

/** Months between "YYYY-MM" (or ISO date) values; a project finishing earlier than promised has slipped 0. */
export function monthsSlipped(original: string, current: string): number {
  const ym = (s: string) => {
    const [y, m] = s.split("-").map(Number);
    return y! * 12 + (m! - 1);
  };
  return Math.max(0, ym(current) - ym(original));
}

export function pctBooked(booked: number, total: number): number | null {
  if (!(total > 0) || booked < 0) return null;
  return Math.round((booked / total) * 100);
}

/** Flats per acre of land. */
export function density(units: number, landAcres: number): number | null {
  if (!(units > 0) || !(landAcres > 0)) return null;
  return Math.round(units / landAcres);
}

/**
 * GST on a flat bought from the developer.
 * - Ready (completion certificate received): no GST.
 * - Affordable housing: 1% when the price is up to ₹45 lakh and carpet area up to 90 m² outside the six
 *   metros named in the rule (Mumbai region, Delhi NCR, Bengaluru, Chennai, Hyderabad, Kolkata), which includes Pune.
 * - Otherwise 5% while under construction.
 */
export const GST = { standardPct: 5, affordablePct: 1, affordableMaxPrice: 45_00_000, affordableMaxCarpetSqft: 968 } as const;

export function gstRatePct({ status, price, carpetSqft }: { status: ProjectStatus; price: number; carpetSqft: number }): number {
  if (status === "ready") return 0;
  return price <= GST.affordableMaxPrice && carpetSqft <= GST.affordableMaxCarpetSqft ? GST.affordablePct : GST.standardPct;
}

export type CostItem = { key: "agreement" | "gst" | "stampDuty" | "registration" | "deposit"; label: string; amount: number; note?: string };

export type AllInInput = {
  /** Base price from the developer's price sheet. */
  price: number;
  carpetSqft: number;
  parking?: number;
  /** Other charges included in the agreement (floor rise, development charges). */
  otherCharges?: number;
  maintenanceDeposit?: number;
  status: ProjectStatus;
  civicBody: CivicBody;
  buyer: Buyer;
};

/** Itemised cost of buying one flat, from the agreement value to the keys. */
export function allInCost(input: AllInInput): { items: CostItem[]; total: number; stampDutyIsEstimate: boolean } {
  const agreement = input.price + (input.parking ?? 0) + (input.otherCharges ?? 0);
  const gstPct = gstRatePct({ status: input.status, price: agreement, carpetSqft: input.carpetSqft });
  const duty = calculateStampDuty({ agreementValue: agreement, buyer: input.buyer })!;
  const stampDutyIsEstimate = input.civicBody !== "PMC" && input.civicBody !== "PCMC";

  const items: CostItem[] = [{ key: "agreement", label: "Agreement value (price, parking, other charges)", amount: agreement }];
  if (gstPct > 0) items.push({ key: "gst", label: `GST at ${gstPct}%`, amount: Math.round((agreement * gstPct) / 100) });
  items.push({
    key: "stampDuty",
    label: `Stamp duty at ${duty.stampDutyRatePct}%`,
    amount: duty.stampDuty,
    note: stampDutyIsEstimate ? "Estimate at Pune municipal rates; confirm with the sub-registrar" : undefined,
  });
  items.push({ key: "registration", label: "Registration (1%, up to ₹30,000)", amount: duty.registrationFee });
  if (input.maintenanceDeposit) items.push({ key: "deposit", label: "Maintenance deposit", amount: input.maintenanceDeposit });

  return { items, total: items.reduce((s, i) => s + i.amount, 0), stampDutyIsEstimate };
}
