import { formatInrShort } from "@/lib/format";
import type { ProjectView } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-08" → "Aug 2027". */
export function monthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m! - 1]} ${y}`;
}

/** "2026-11-20" (or a full ISO timestamp, as the content system stores dates) → "20 Nov 2026". */
export function dayLabel(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTHS[m! - 1]} ${y}`;
}

export function priceRange(p: Pick<ProjectView, "priceMin" | "priceMax">): string {
  return p.priceMin === p.priceMax ? formatInrShort(p.priceMin) : `${formatInrShort(p.priceMin)} – ${formatInrShort(p.priceMax)}`;
}

export const inrNumber = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function rateRange(p: Pick<ProjectView, "rateMin" | "rateMax">): string {
  return p.rateMin === p.rateMax ? inrNumber(p.rateMin) : `${inrNumber(p.rateMin)} – ${inrNumber(p.rateMax)}`;
}

/** A pre-launch project whose MahaRERA registration has not been received (no number anywhere). */
export function awaitingRegistration(p: Pick<ProjectView, "status" | "rera" | "towers">): boolean {
  return p.status === "pre-launch" && p.rera.numbers.length === 0 && p.towers.every((t) => !t.reraNumber);
}

/** Neutral wording: the facts, without alarm. */
export function slipLabel(p: Pick<ProjectView, "slip"> & Partial<Pick<ProjectView, "status" | "rera" | "towers">>): string {
  if (p.slip === null && p.status && p.rera && p.towers && awaitingRegistration({ status: p.status, rera: p.rera, towers: p.towers })) {
    return "MahaRERA registration not yet received";
  }
  if (p.slip === null) return "MahaRERA details awaited";
  if (p.slip === 0) return "On its MahaRERA date";
  return `MahaRERA date moved ${p.slip} month${p.slip === 1 ? "" : "s"}`;
}

/** Value under a "Possession" label: "Aug 2027" or "Ready to move". */
export function possessionValue(p: Pick<ProjectView, "status" | "possession" | "possessionLatest">): string {
  if (p.status === "ready") return "Ready to move";
  if (!p.possession) return "To be announced";
  return p.possessionLatest ? `${monthLabel(p.possession)} – ${monthLabel(p.possessionLatest)}` : monthLabel(p.possession);
}

export function possessionLabel(p: Pick<ProjectView, "status" | "possession" | "possessionLatest">): string {
  return p.status === "ready" ? "Ready to move" : `Possession ${possessionValue(p)}`;
}

export const STATUS_LABEL: Record<ProjectView["status"], string> = {
  "pre-launch": "Pre-launch",
  "new-launch": "New launch",
  "under-construction": "Under construction",
  ready: "Ready to move",
};

export const bhkLabel = (bhks: number[]) => `${bhks.join(", ")} BHK`;

/** MahaRERA's public site, where buyers can check a project by its registration number. */
export const MAHARERA_URL = "https://maharera.maharashtra.gov.in";

/** Search title for a project page, the most descriptive one that fits in 60 characters. */
export function projectTitle(name: string, area: string): string {
  const options = [
    `${name}, ${area}: Prices, MahaRERA Record and Our Take`,
    `${name}, ${area}: Prices and MahaRERA Record`,
    `${name}, ${area}: Prices`,
    `${name}, ${area}`,
  ];
  return options.find((t) => t.length <= 60) ?? name;
}
