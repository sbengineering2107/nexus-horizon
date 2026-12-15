/** Numbers behind the charts on project and developer pages (kept pure so they are tested). */

const monthIndex = (ym: string) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7)) - 1;
const pctOf = (v: number, start: number, end: number) => (end === start ? 100 : Math.round(((v - start) / (end - start)) * 100));
const clamp = (n: number) => Math.min(100, Math.max(0, n));

export type TimelinePoint = { key: "registered" | "start" | "original" | "current"; month: string; pct: number };

/**
 * MahaRERA dates on one line: registration (or three years before the original date when we don't
 * have it) to the current completion date, with any delay as its own stretch and today marked.
 */
export function reraTimeline(input: { registeredOn?: string; original: string; current: string; today: string }) {
  const first = input.registeredOn ? input.registeredOn.slice(0, 7) : `${Number(input.original.slice(0, 4)) - 3}${input.original.slice(4, 7)}`;
  const start = monthIndex(first);
  const end = Math.max(monthIndex(input.original), monthIndex(input.current));
  const delayed = monthIndex(input.current) > monthIndex(input.original);
  const points: TimelinePoint[] = [
    { key: input.registeredOn ? "registered" : "start", month: first, pct: 0 },
    ...(delayed ? [{ key: "original" as const, month: input.original, pct: pctOf(monthIndex(input.original), start, end) }] : []),
    { key: "current", month: input.current, pct: pctOf(monthIndex(input.current), start, end) },
  ];
  const months = monthIndex(input.current) - monthIndex(input.original);
  return {
    points,
    delay: delayed ? { fromPct: points[1]!.pct, toPct: 100, months } : null,
    todayPct: clamp(pctOf(monthIndex(input.today.slice(0, 7)), start, end)),
  };
}

/** Bar length as a % of the largest value; anything above zero stays visible. */
export function barPct(value: number, max: number): number {
  if (max <= 0 || value <= 0) return 0;
  return Math.max(4, Math.round((value / max) * 100));
}

/** Our rough guide to how crowded a project is, on a 0–200 flats-per-acre scale. */
export const DENSITY_SCALE_MAX = 200;
export function densityBand(perAcre: number) {
  const band = perAcre <= 100 ? "spacious" : perAcre <= 180 ? "moderate" : "dense";
  const label = { spacious: "Spacious", moderate: "Moderate", dense: "Dense" }[band];
  return { band, label, pct: clamp(Math.round((perAcre / DENSITY_SCALE_MAX) * 100)) } as const;
}

/** Each cost item's share of the total, to one decimal place. */
export function costSegments<T extends { amount: number }>(items: T[]): (T & { pct: number })[] {
  const total = items.reduce((s, i) => s + i.amount, 0);
  return items.map((i) => ({ ...i, pct: total ? Math.round((i.amount / total) * 1000) / 10 : 0 }));
}

/** Months between the promised date and handover; null while not handed over. */
export function deliveryLate(promised: string, delivered: string | undefined): number | null {
  return delivered ? Math.max(0, monthIndex(delivered) - monthIndex(promised)) : null;
}

export type AmenityIcon =
  | "pool" | "gym" | "kids" | "club" | "garden" | "track" | "sport" | "games" | "ev" | "power" | "water" | "security" | "other";

const AMENITY_WORDS: [AmenityIcon, RegExp][] = [
  ["pool", /pool|swim/i],
  ["gym", /gym|fitness/i],
  ["kids", /child|kid|play/i],
  ["club", /club|hall|lounge/i],
  ["garden", /garden|park|lawn|green|tree/i],
  ["track", /jog|walk|track|cycl/i],
  ["sport", /cricket|tennis|badminton|court|football|basket|sport/i],
  ["games", /indoor|games|chess|billiard/i],
  ["ev", /\bev\b|electric vehicle|charging/i],
  ["power", /power|backup|solar|generator/i],
  ["water", /rain|water|stp|sewage/i],
  ["security", /secur|cctv|guard|intercom/i],
];

export function amenityIcon(name: string): AmenityIcon {
  return AMENITY_WORDS.find(([, re]) => re.test(name))?.[0] ?? "other";
}
