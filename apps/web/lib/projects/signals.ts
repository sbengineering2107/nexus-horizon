/**
 * The decision aids on a project page: the "at a glance" signals, the checklist of sections, the
 * one-line takeaways and the budget/EMI helpers. Every rule is the same for every project
 * (partner or not) and is written out in each signal's `why`, so a buyer can see how it was set.
 */
import { calculateEmi } from "@/lib/calculators/emi";
import { formatInrShort } from "@/lib/format";
import { allInCost, monthsSlipped } from "./calc";
import { monthLabel } from "./format";
import type { DeveloperRecord, ProjectView } from "./types";
import { densityBand } from "./visuals";

export type Tone = "good" | "watch" | "neutral";
export type SectionId = "maharera" | "prices" | "true-cost" | "location" | "facts" | "developer";

export type Signal = {
  key: "possession" | "developer" | "demand" | "complaints" | "space" | "price";
  label: string;
  tone: Tone;
  title: string;
  why: string;
  section: SectionId;
};

/** A past project counts as on time if it was completed within 3 months of the promised date. */
const ON_TIME_GRACE_MONTHS = 3;

export function projectSignals(p: ProjectView, peers: ProjectView[], dev: DeveloperRecord | undefined): Signal[] {
  const out: Signal[] = [];

  if (p.slip === null) {
    if (p.status === "pre-launch") {
      out.push({
        key: "possession",
        label: "Possession date",
        tone: "neutral",
        title: "Pre-launch: MahaRERA details awaited",
        why: "Grey when we have not yet checked a MahaRERA completion date for the project, usually because it is still at the token or EOI stage.",
        section: "maharera",
      });
    }
  } else {
    out.push(
      p.slip === 0
        ? {
            key: "possession",
            label: "Possession date",
            tone: "good",
            title: "On its MahaRERA date",
            why: "Green when the completion date registered with MahaRERA has never been moved.",
            section: "maharera",
          }
        : {
            key: "possession",
            label: "Possession date",
            tone: "watch",
            title: `Moved ${p.slip} month${p.slip === 1 ? "" : "s"}`,
            why: "Amber when the completion date registered with MahaRERA has been moved later, by any amount.",
            section: "maharera",
          },
    );
  }

  if (dev) {
    const done = dev.deliveries.filter((d) => d.delivered);
    const late = done.filter((d) => monthsSlipped(d.promised, d.delivered!) > ON_TIME_GRACE_MONTHS).length;
    const why = `Counts the developer's completed Pune projects we have on record. On time means completed within ${ON_TIME_GRACE_MONTHS} months of the date promised to MahaRERA; amber if any was later.`;
    out.push(
      done.length === 0
        ? { key: "developer", label: "Developer record", tone: "neutral", title: "No past Pune record with us yet", why, section: "developer" }
        : late === 0
          ? { key: "developer", label: "Developer record", tone: "good", title: `${done.length} of ${done.length} past projects on time`, why, section: "developer" }
          : { key: "developer", label: "Developer record", tone: "watch", title: `${late} of ${done.length} past projects late`, why, section: "developer" },
    );
  }

  if (p.booked !== null) {
    out.push({
      key: "demand",
      label: "Demand",
      tone: p.booked >= 60 ? "good" : "neutral",
      title: `${p.booked}% of flats booked`,
      why: "From the booking figures the developer reports to MahaRERA. Green at 60% or more; lower is not a warning, just less proof of demand so far.",
      section: "maharera",
    });
  }

  if (p.rera.complaints !== undefined) {
    const n = p.rera.complaints;
    out.push({
      key: "complaints",
      label: "Complaints",
      tone: n === 0 ? "good" : "watch",
      title: n === 0 ? "No complaints on MahaRERA" : `${n} complaint${n === 1 ? "" : "s"} on MahaRERA`,
      why: "Complaints filed against the project on MahaRERA. Amber if there are any; read them before booking.",
      section: "maharera",
    });
  }

  if (p.densityPerAcre !== null) {
    const d = densityBand(p.densityPerAcre);
    out.push({
      key: "space",
      label: "Space",
      tone: d.band === "spacious" ? "good" : d.band === "dense" ? "watch" : "neutral",
      title: `${p.densityPerAcre} flats per acre, ${d.label.toLowerCase()}`,
      why: "Flats divided by land area. Our rough guide: up to 100 an acre is spacious, 100–180 moderate, above 180 dense.",
      section: "facts",
    });
  }

  const sameArea = peers.filter((o) => o.area === p.area && o.sample === p.sample);
  if (sameArea.length >= 2) {
    const sorted = [...sameArea].sort((a, b) => a.rateMin - b.rateMin);
    const rank = sorted.findIndex((o) => o.slug === p.slug);
    const where = rank === 0 ? "Lowest" : rank === sorted.length - 1 ? "Highest" : "Mid-range";
    out.push({
      key: "price",
      label: "Price",
      tone: rank === 0 ? "good" : "neutral",
      title: `${where} ₹/sq ft of ${sorted.length} we list in ${p.areaName}`,
      why: `Compares the lowest carpet-area rate with the other projects we list in ${p.areaName}, not the whole market.`,
      section: "prices",
    });
  }

  return out;
}

export type ChecklistStep = { id: SectionId; label: string };

/** The sections a buyer should go through before a site visit, in page order. */
export function checklistSteps(p: Pick<ProjectView, "commute" | "building" | "amenities" | "banks">, hasDeveloper: boolean): ChecklistStep[] {
  const hasFacts = Boolean(p.building) || p.amenities.length > 0 || p.banks.length > 0;
  return [
    { id: "maharera" as const, label: "Delays" },
    { id: "prices" as const, label: "Prices" },
    { id: "true-cost" as const, label: "True cost" },
    ...(p.commute ? [{ id: "location" as const, label: "Commute" }] : []),
    ...(hasFacts ? [{ id: "facts" as const, label: "Space" }] : []),
    ...(hasDeveloper ? [{ id: "developer" as const, label: "Developer" }] : []),
  ];
}

/** One plain-words line per section: what it means for the buyer. */
export function takeaways(p: ProjectView, dev: DeveloperRecord | undefined): Partial<Record<SectionId, string>> {
  const t: Partial<Record<SectionId, string>> = {};

  const current = p.rera.currentCompletion;
  if (p.slip === 0) t.maharera = "On track so far: the MahaRERA date has not moved.";
  else if (p.slip !== null && current)
    t.maharera = p.developerPossession
      ? `Plan for ${monthLabel(current)}, the current MahaRERA date, not the developer's ${monthLabel(p.developerPossession)}.`
      : `Plan for ${monthLabel(current)}, the current MahaRERA date.`;
  else if (p.possession)
    t.maharera = `Possession is expected ${p.possessionLatest ? `between ${monthLabel(p.possession)} and ${monthLabel(p.possessionLatest)}, depending on the tower` : `around ${monthLabel(p.possession)}`}. Ask us to confirm on MahaRERA before you pay a token.`;

  const rows = p.prices.rows.filter((r) => !r.soldOut).sort((a, b) => a.price - b.price);
  if (rows.length) {
    const [first, next] = rows;
    t.prices = next
      ? `${first!.label} at ${formatInrShort(first!.price)} is the entry point; ${next.label} is ${formatInrShort(next.price - first!.price)} more.`
      : `${first!.label} at ${formatInrShort(first!.price)} is the only type still available.`;
  }

  const base = rows[0] ?? p.prices.rows[0]!;
  const cost = allInCost({
    price: base.price,
    carpetSqft: base.carpetSqft,
    parking: p.prices.parking,
    otherCharges: p.prices.otherCharges,
    maintenanceDeposit: p.prices.maintenanceDeposit,
    status: p.status,
    civicBody: p.civicBody,
    buyer: "man-or-joint",
  });
  const agreement = cost.items.find((i) => i.key === "agreement")!.amount;
  const extraPct = Math.round(((cost.total - agreement) / agreement) * 100);
  t["true-cost"] = `Budget about ${extraPct}% above the agreement value for ${p.status === "ready" ? "stamp duty, registration and deposit" : "GST, stamp duty, registration and deposit"}.`;

  if (p.commute) {
    const sorted = [...p.commute.items].sort((a, b) => a.minutes - b.minutes);
    const s = sorted[0]!;
    const l = sorted.at(-1)!;
    t.location =
      sorted.length > 1
        ? `Shortest drive: ${s.to} in ${s.minutes} min. Longest: ${l.to} in ${l.minutes} min.`
        : `${s.to} is ${s.minutes} min away.`;
  }

  if (p.densityPerAcre !== null) {
    const band = densityBand(p.densityPerAcre).band;
    t.facts = {
      spacious: "Spacious for Pune: more open space per family.",
      moderate: "Moderate density: expect busy lifts and common areas at peak hours.",
      dense: "Dense: check lift count and open space on your site visit.",
    }[band];
  }

  if (dev) {
    const done = dev.deliveries.filter((d) => d.delivered);
    const lates = done.map((d) => monthsSlipped(d.promised, d.delivered!)).filter((m) => m > ON_TIME_GRACE_MONTHS);
    if (done.length && lates.length === 0) t.developer = "Past projects were completed on time.";
    else if (lates.length) {
      const all = lates.length === done.length;
      const lead = all ? (done.length === 2 ? "Both past projects were late" : `All ${done.length} past projects were late`) : `${lates.length} of ${done.length} past projects were late`;
      t.developer = `${lead}, by up to ${Math.max(...lates)} months. Keep a buffer in your plans.`;
    }
  }

  return t;
}

/** How the buyer's budget compares with the all-in cost. */
export function budgetFit(total: number, budget: number): { fits: boolean; diff: number } {
  return { fits: budget >= total, diff: Math.abs(budget - total) };
}

/** Rough EMI: an 80% loan at 8.5% a year for 20 years (our EMI calculator's defaults). */
export const EMI_ASSUMPTION = { loanPct: 80, ratePct: 8.5, years: 20 };
export function estimateEmi(agreementValue: number): number {
  return calculateEmi({ principal: (agreementValue * EMI_ASSUMPTION.loanPct) / 100, annualRatePct: EMI_ASSUMPTION.ratePct, years: EMI_ASSUMPTION.years })!.emi;
}

export function commuteFeel(minutes: number): string {
  return minutes <= 20 ? "a short daily commute" : minutes <= 40 ? "a manageable daily commute" : "a long daily commute";
}
