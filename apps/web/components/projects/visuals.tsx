/**
 * Charts and icon blocks for project and developer pages. Server-rendered SVG and CSS: no chart
 * library and no client JavaScript, so they add almost nothing to page weight.
 */
import {
  ArrowUpDown,
  Baby,
  BadgeCheck,
  Building2,
  CalendarClock,
  Car,
  Check,
  CircleCheck,
  Droplets,
  Dumbbell,
  Footprints,
  Gamepad2,
  Hospital,
  House,
  IndianRupee,
  Landmark,
  LandPlot,
  Layers,
  PlugZap,
  Ruler,
  School,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  TrainFront,
  Trees,
  TriangleAlert,
  Trophy,
  Users,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { formatInrShort } from "@/lib/format";
import { carpetRate } from "@/lib/projects/calc";
import { dayLabel, inrNumber, monthLabel } from "@/lib/projects/format";
import type { ReadyReckonerView } from "@/lib/projects/ready-reckoner";
import type { PriceRow } from "@/lib/projects/types";
import {
  amenityIcon,
  barPct,
  deliveryLate,
  densityBand,
  reraTimeline,
  DENSITY_SCALE_MAX,
  type AmenityIcon,
} from "@/lib/projects/visuals";

const ICON = { size: 20, strokeWidth: 1.75, "aria-hidden": true } as const;

/* ───────────── Key facts ───────────── */

export type KeyFact = { icon: "price" | "area" | "possession" | "booked" | "rera" | "reraLate"; label: string; value: React.ReactNode };

const KEY_ICONS: Record<KeyFact["icon"], LucideIcon> = {
  price: IndianRupee,
  area: Ruler,
  possession: CalendarClock,
  booked: Users,
  rera: BadgeCheck,
  reraLate: TriangleAlert,
};

/** The facts a buyer asks first, as icon tiles. */
export function KeyFacts({ facts }: { facts: KeyFact[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {facts.map((f) => {
        const Icon = KEY_ICONS[f.icon];
        return (
          <div key={f.label} className="flex gap-3 rounded-lg border border-line bg-white p-3.5">
            <span className={`mt-0.5 shrink-0 ${f.icon === "reraLate" ? "text-gold-deep" : "text-navy"}`}>
              <Icon {...ICON} />
            </span>
            <div className="min-w-0">
              <dt className="text-sm text-slate">{f.label}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-basalt">{f.value}</dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
}

/* ───────────── MahaRERA timeline ───────────── */

const POINT_LABEL = { registered: "Registered", start: "", original: "Original date", current: "Current date" } as const;

/**
 * Registration → original completion date → current completion date. A delay shows as a gold
 * stretch; a small marker shows where today falls.
 */
export function ReraTimeline({
  registeredOn,
  original,
  current,
  today,
}: {
  registeredOn?: string;
  original: string;
  current: string;
  today: string;
}) {
  const t = reraTimeline({ registeredOn, original, current, today });
  const milestones = t.points.filter((pt) => pt.key !== "start");
  return (
    <figure className="rounded-xl border border-line bg-white p-5">
      <figcaption className="sr-only">
        MahaRERA completion timeline{t.delay ? `: moved ${t.delay.months} months from ${monthLabel(original)} to ${monthLabel(current)}` : ""}
      </figcaption>
      <div className="relative mx-2 mt-7 h-2" aria-hidden="true">
        <div className="absolute inset-0 rounded-full bg-mist" />
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-navy"
          style={{ width: `${t.delay ? t.delay.fromPct : 100}%` }}
        />
        {t.delay && (
          <div
            className="absolute inset-y-0 rounded-r-full bg-gold"
            style={{ left: `${t.delay.fromPct}%`, width: `${t.delay.toPct - t.delay.fromPct}%` }}
          />
        )}
        {t.points.map((pt) => (
          <span
            key={pt.key}
            className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white ${
              pt.key === "current" && t.delay ? "bg-gold" : "bg-navy"
            } ${pt.key === "start" ? "hidden" : ""} shadow-[0_0_0_1px_var(--color-mist-strong)]`}
            style={{ left: `${pt.pct}%` }}
          />
        ))}
        <span className="absolute -top-7 -translate-x-1/2 text-xs font-semibold text-slate" style={{ left: `${t.todayPct}%` }}>
          Today
          <span className="mx-auto mt-0.5 block h-2.5 w-px bg-slate" />
        </span>
      </div>
      <ol className={`mt-5 grid gap-3 ${milestones.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {milestones.map((pt) => (
          <li key={pt.key} className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`h-3 w-3 shrink-0 rounded-full ${pt.key === "current" && t.delay ? "bg-gold" : "bg-navy"}`}
            />
            <span>
              <span className="block text-sm text-slate">{POINT_LABEL[pt.key]}</span>
              <span className="font-semibold text-basalt">
                {monthLabel(pt.month)}
                {pt.key === "current" && t.delay && <span className="ml-1.5 text-sm text-gold-deep">+{t.delay.months} months</span>}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** A ring that fills to a percentage (construction progress). */
export function ProgressRing({ pct, label, note }: { pct: number; label: string; note?: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0 -rotate-90" role="img" aria-label={`${label}: ${pct}%`}>
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-mist)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="var(--color-navy)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className="ring-fill"
          style={{ "--ring-from": c } as React.CSSProperties}
        />
        <text x="40" y="40" dy="0.35em" textAnchor="middle" className="fill-basalt text-[17px] font-semibold" transform="rotate(90 40 40)">
          {Math.round(pct)}%
        </text>
      </svg>
      <div>
        <p className="font-semibold text-basalt">{label}</p>
        {note && <p className="text-sm text-slate">{note}</p>}
      </div>
    </div>
  );
}

/** A labelled horizontal meter, e.g. flats booked out of the total. */
export function Meter({ pct, label, value, tone = "navy" }: { pct: number; label: string; value: string; tone?: "navy" | "gold" }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-slate">{label}</span>
        <span className="font-semibold tabular-nums text-basalt">{value}</span>
      </div>
      <div className="mt-2 h-2.5 rounded-full bg-mist" aria-hidden="true">
        <div className={`h-full rounded-full ${tone === "gold" ? "bg-gold" : "bg-navy"}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}

/** Small icon + label + value, for counts like complaints and litigation. */
export function IconStat({ good, label, value }: { good: boolean; label: string; value: React.ReactNode }) {
  const Icon = good ? ShieldCheck : TriangleAlert;
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-white px-3.5 py-3">
      <span className={good ? "text-emerald-700" : "text-gold-deep"}>
        <Icon {...ICON} />
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-slate">{label}</span>
        <span className="font-semibold text-basalt">{value}</span>
      </span>
    </div>
  );
}

/* ───────────── Our take ───────────── */

export function PointList({ items, tone }: { items: string[]; tone: "good" | "watch" }) {
  const Icon = tone === "good" ? Check : TriangleAlert;
  return (
    <ul className="mt-3 space-y-2.5">
      {items.map((s) => (
        <li key={s} className="flex gap-3 text-basalt">
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              tone === "good" ? "bg-emerald-50 text-emerald-700" : "bg-gold/15 text-gold-deep"
            }`}
          >
            <Icon size={15} strokeWidth={2.25} />
          </span>
          {s}
        </li>
      ))}
    </ul>
  );
}

const RISK_ORDER = ["low", "medium", "high"] as const;
const RISK_TEXT = { low: "Low", medium: "Medium", high: "High" } as const;
const RISK_COLOR = { low: "bg-emerald-600", medium: "bg-gold", high: "bg-red-700" } as const;

/** Three-step Low / Medium / High meter for delay risk. */
export function RiskMeter({ level, note }: { level: "low" | "medium" | "high"; note: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-basalt">Delay risk: {RISK_TEXT[level]}</p>
      <div className="mt-2 grid max-w-xs grid-cols-3 gap-1.5" aria-hidden="true">
        {RISK_ORDER.map((k, n) => (
          <div key={k}>
            <div className={`h-2 rounded-full ${n <= RISK_ORDER.indexOf(level) ? RISK_COLOR[level] : "bg-mist"}`} />
            <span className={`mt-1 block text-xs ${k === level ? "font-semibold text-basalt" : "text-slate"}`}>{RISK_TEXT[k]}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-basalt">{note}</p>
    </div>
  );
}

export function FitCards({ bestFor, notFor }: { bestFor: string; notFor: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[
        { Icon: ThumbsUp, title: "Best for", text: bestFor, tone: "text-emerald-700" },
        { Icon: ThumbsDown, title: "Not for", text: notFor, tone: "text-slate" },
      ].map(({ Icon, title, text, tone }) => (
        <div key={title} className="rounded-lg border border-line bg-white p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-basalt">
            <span className={tone}>
              <Icon size={18} strokeWidth={1.75} aria-hidden />
            </span>
            {title}
          </p>
          <p className="mt-1.5 text-basalt">{text}</p>
        </div>
      ))}
    </div>
  );
}

/* ───────────── Prices ───────────── */

/** One bar per flat type, so the price steps between types are visible. */
export function PriceBars({ rows, priceType = "exact" }: { rows: PriceRow[]; priceType?: "exact" | "onwards" | "launch" | "negotiable" }) {
  const max = Math.max(...rows.map((r) => r.priceMax ?? r.price));
  const suffix = priceType === "onwards" ? " onwards" : "";
  return (
    <ul className="space-y-4">
      {rows.map((row) => {
        const top = row.priceMax ?? row.price;
        const low = (row.price / max) * 100;
        return (
          <li key={row.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-basalt">
                {row.label}
                {row.tower && <span className="ml-2 text-sm font-normal text-slate">{row.tower}</span>}
                {row.soldOut && <span className="ml-2 rounded bg-mist px-1.5 py-0.5 text-xs font-normal text-slate">Sold out</span>}
              </span>
              <span className={`text-right font-semibold tabular-nums ${row.soldOut ? "text-slate" : "text-navy-deep"}`}>
                {row.priceMax ? `${formatInrShort(row.price)} – ${formatInrShort(row.priceMax)}` : formatInrShort(row.price)}
                {suffix}
              </span>
            </div>
            <div className="relative mt-1.5 h-3 rounded-full bg-mist" aria-hidden="true">
              <div className={`h-full rounded-full ${row.soldOut ? "bg-mist-strong" : "bg-navy"}`} style={{ width: `${barPct(row.price, max)}%` }} />
              {row.priceMax && (
                // The lighter stretch is the floor or unit premium up to the top price.
                <div
                  className={`absolute inset-y-0 rounded-r-full ${row.soldOut ? "bg-mist-strong/60" : "bg-navy/35"}`}
                  style={{ left: `${low}%`, width: `${barPct(top, max) - low}%` }}
                />
              )}
            </div>
            <p className="mt-1 text-sm tabular-nums text-slate">
              {row.carpetSqftMax ? `${row.carpetSqft}–${row.carpetSqftMax}` : row.carpetSqft} sq ft carpet ·{" "}
              {inrNumber(carpetRate(row.price, row.carpetSqftMax ?? row.carpetSqft)!)} per sq ft{row.priceMax || row.carpetSqftMax ? " and up" : ""}
              {row.priceMax && ", higher floors cost more"}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/* ───────────── Towers, booking and payment ───────────── */

const TOWER_STATUS = {
  available: { text: "Available", cls: "bg-emerald-50 text-emerald-800" },
  "sold-out": { text: "Sold out", cls: "bg-mist text-slate" },
  "pre-launch": { text: "Pre-launch", cls: "bg-gold/15 text-gold-deep" },
} as const;

/** Towers or phases with their own MahaRERA number and possession date. */
export function TowerList({ towers }: { towers: { name: string; reraNumber?: string; possession?: string; status: keyof typeof TOWER_STATUS; note?: string }[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {towers.map((t) => (
        <li key={t.name} className={`rounded-lg border border-line bg-white p-4 ${t.status === "sold-out" ? "opacity-70" : ""}`}>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-semibold text-basalt">
              <span className="text-navy">
                <Building2 size={18} strokeWidth={1.75} aria-hidden />
              </span>
              {t.name}
            </span>
            <span className={`rounded px-2 py-0.5 text-xs font-semibold ${TOWER_STATUS[t.status].cls}`}>{TOWER_STATUS[t.status].text}</span>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-slate">Possession</dt>
              <dd className="font-semibold text-basalt">{t.possession ? monthLabel(t.possession) : "Not announced"}</dd>
            </div>
            <div>
              <dt className="text-slate">MahaRERA no.</dt>
              <dd className="font-semibold text-basalt [overflow-wrap:anywhere]">{t.reraNumber ?? "Awaited"}</dd>
            </div>
          </dl>
          {t.note && <p className="mt-2 text-sm text-slate">{t.note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Token amounts for pre-launch or EOI bookings. */
export function BookingTokens({ tokens, note }: { tokens: { label: string; amount: number }[]; note?: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <p className="font-semibold text-basalt">Book with a token</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {tokens.map((t) => (
          <li key={t.label} className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-sm text-basalt">
            {t.label}: <span className="font-semibold tabular-nums">{formatInrShort(t.amount)}</span>
          </li>
        ))}
      </ul>
      {note && <p className="mt-2 text-sm text-slate">{note}</p>}
    </div>
  );
}

/**
 * The payment plan as one bar split by stage, plus the list. Stages are grouped into when the
 * money goes: at booking and agreement, during construction, and at possession.
 */
export function PaymentPlan({ stages }: { stages: { stage: string; pct: number }[] }) {
  const total = stages.reduce((s, x) => s + x.pct, 0);
  const bucket = (stage: string) => (/book|agreement/i.test(stage) ? "start" : /possession/i.test(stage) ? "end" : "build");
  const sums = { start: 0, build: 0, end: 0 };
  for (const x of stages) sums[bucket(x.stage)] += x.pct;
  const groups = [
    { key: "start", label: "At booking and agreement", cls: "bg-navy" },
    { key: "build", label: "As construction progresses", cls: "bg-navy-soft" },
    { key: "end", label: "At possession", cls: "bg-gold" },
  ] as const;
  return (
    <div>
      <div className="flex h-4 overflow-hidden rounded-full bg-mist" aria-hidden="true">
        {groups.map((g) => (sums[g.key] > 0 ? <span key={g.key} className={g.cls} style={{ width: `${(sums[g.key] / (total || 1)) * 100}%` }} /> : null))}
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {groups
          .filter((g) => sums[g.key] > 0)
          .map((g) => (
            <li key={g.key} className="flex items-center gap-2 text-sm text-basalt">
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${g.cls}`} />
              <span>
                <span className="font-semibold tabular-nums">{Math.round(sums[g.key] * 10) / 10}%</span> {g.label.toLowerCase()}
              </span>
            </li>
          ))}
      </ul>
      <details className="mt-4 rounded-lg border border-line bg-white">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-navy">See all {stages.length} stages</summary>
        <ol className="divide-y divide-line px-4 pb-2 text-sm">
          {stages.map((x, n) => (
            <li key={`${n}-${x.stage}`} className="flex justify-between gap-4 py-2">
              <span className="text-basalt">{x.stage}</span>
              <span className="font-semibold tabular-nums text-basalt">{x.pct}%</span>
            </li>
          ))}
        </ol>
      </details>
      {Math.round(total) !== 100 && <p className="mt-2 text-sm text-gold-deep">The stages add up to {total}%, as given by the developer.</p>}
    </div>
  );
}

export function Conditions({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((c) => (
        <li key={c} className="flex gap-3 text-basalt">
          <span className="mt-0.5 text-gold-deep">
            <TriangleAlert size={17} strokeWidth={1.9} aria-hidden />
          </span>
          {c}
        </li>
      ))}
    </ul>
  );
}

/* ───────────── Location ───────────── */

/** Commute times as bars, longest trip = full width. */
export function CommuteBars({ items }: { items: { to: string; minutes: number; mode: "car" | "metro" }[] }) {
  const max = Math.max(...items.map((i) => i.minutes));
  return (
    <ul className="space-y-3.5">
      {items.map((c) => {
        const Icon = c.mode === "metro" ? TrainFront : Car;
        return (
          <li key={c.to} className="grid grid-cols-[1.5rem_1fr] items-center gap-x-3">
            <span className="text-navy">
              <Icon {...ICON} />
            </span>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-basalt">{c.to}</span>
                <span className="font-semibold tabular-nums text-basalt">
                  {c.minutes} min {c.mode === "metro" ? "by metro" : "by car"}
                </span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-mist" aria-hidden="true">
                <div className="h-full rounded-full bg-navy-soft" style={{ width: `${barPct(c.minutes, max)}%` }} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function NearbyList({ metro, schools, hospitals }: { metro?: string; schools: string[]; hospitals: string[] }) {
  const rows = [
    metro && { Icon: TrainFront, label: "Nearest metro", value: metro },
    schools.length > 0 && { Icon: School, label: "Schools nearby", value: schools.join(", ") },
    hospitals.length > 0 && { Icon: Hospital, label: "Hospitals nearby", value: hospitals.join(", ") },
  ].filter(Boolean) as { Icon: LucideIcon; label: string; value: string }[];
  if (!rows.length) return null;
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {rows.map(({ Icon, label, value }) => (
        <div key={label} className="flex gap-3 rounded-lg border border-line bg-white p-3.5">
          <span className="mt-0.5 text-navy">
            <Icon {...ICON} />
          </span>
          <div>
            <dt className="text-sm text-slate">{label}</dt>
            <dd className="mt-0.5 text-basalt">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

/* ───────────── Project facts ───────────── */

export type FactTile = { icon: "land" | "towers" | "floors" | "flats" | "perFloor" | "lifts" | "open"; label: string; value: React.ReactNode };

const FACT_ICONS: Record<FactTile["icon"], LucideIcon> = {
  land: LandPlot,
  towers: Building2,
  floors: Layers,
  flats: House,
  perFloor: Users,
  lifts: ArrowUpDown,
  open: Trees,
};

export function FactTiles({ tiles }: { tiles: FactTile[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tiles.map((t) => {
        const Icon = FACT_ICONS[t.icon];
        return (
          <div key={t.label} className="rounded-lg border border-line bg-white p-4">
            <span className="text-navy">
              <Icon size={22} strokeWidth={1.6} aria-hidden />
            </span>
            <dt className="mt-2 text-sm text-slate">{t.label}</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums text-basalt">{t.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** Where a project's flats-per-acre falls between spacious and dense. */
export function DensityMeter({ perAcre }: { perAcre: number }) {
  const d = densityBand(perAcre);
  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-basalt">
          {perAcre} flats per acre: <span className={d.band === "dense" ? "text-gold-deep" : "text-navy"}>{d.label}</span>
        </p>
        <p className="text-sm text-slate">Fewer flats per acre usually means more open space and less crowding.</p>
      </div>
      <div className="relative mt-4 h-3" aria-hidden="true">
        <div className="absolute inset-0 grid grid-cols-[50%_40%_10%] overflow-hidden rounded-full">
          <span className="bg-emerald-600/70" />
          <span className="bg-gold/70" />
          <span className="bg-red-700/60" />
        </div>
        <span
          className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-navy shadow-[0_0_0_1px_var(--color-navy)]"
          style={{ left: `${d.pct}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate" aria-hidden="true">
        <span>0</span>
        <span>Spacious · up to 100</span>
        <span>{DENSITY_SCALE_MAX}+</span>
      </div>
      <p className="mt-2 text-xs text-slate">Our rough guide for Pune projects: up to 100 spacious, 100–180 moderate, above 180 dense.</p>
    </div>
  );
}

const AMENITY_ICONS: Record<AmenityIcon, LucideIcon> = {
  pool: Waves,
  gym: Dumbbell,
  kids: Baby,
  club: Landmark,
  garden: Trees,
  track: Footprints,
  sport: Trophy,
  games: Gamepad2,
  ev: PlugZap,
  power: Zap,
  water: Droplets,
  security: ShieldCheck,
  other: CircleCheck,
};

export function AmenityGrid({ groups }: { groups: { group: string; items: string[] }[] }) {
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g.group}>
          <h3 className="text-lg">{g.group}</h3>
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {g.items.map((it) => {
              const Icon = AMENITY_ICONS[amenityIcon(it)];
              return (
                <li key={it} className="flex items-center gap-2.5 rounded-lg border border-line bg-white px-3 py-2.5 text-[0.95rem] text-basalt">
                  <span className="text-navy">
                    <Icon size={18} strokeWidth={1.75} aria-hidden />
                  </span>
                  {it}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ───────────── Developer delivery record ───────────── */

export function lateText(late: number | null): string {
  if (late === null) return "Not yet completed";
  return late === 0 ? "On time" : `${late} month${late === 1 ? "" : "s"} late`;
}

/**
 * Past projects as rows: promised date against handover, with a bar for how late it was
 * (on a scale of the latest delivery in the list, at least 12 months).
 */
export function DeliveryRecord({ deliveries }: { deliveries: { project: string; promised: string; delivered?: string }[] }) {
  const lates = deliveries.map((d) => deliveryLate(d.promised, d.delivered));
  const scale = Math.max(12, ...lates.map((l) => l ?? 0));
  return (
    <ul className="space-y-3">
      {deliveries.map((d, n) => {
        const late = lates[n] ?? null;
        const onTime = late === 0;
        return (
          <li key={d.project} className="rounded-lg border border-line bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-semibold text-basalt">{d.project}</span>
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                  late === null ? "text-slate" : onTime ? "text-emerald-700" : "text-gold-deep"
                }`}
              >
                {onTime ? <Check size={16} strokeWidth={2.25} aria-hidden /> : late !== null && <TriangleAlert size={16} strokeWidth={2} aria-hidden />}
                {lateText(late)}
              </span>
            </div>
            <p className="mt-1 text-sm tabular-nums text-slate">
              Promised {monthLabel(d.promised)} · Completed {d.delivered ? monthLabel(d.delivered) : "–"}
            </p>
            {late !== null && late > 0 && (
              <div className="mt-2 h-2 rounded-full bg-mist" aria-hidden="true">
                <div className="h-full rounded-full bg-gold" style={{ width: `${barPct(late, scale)}%` }} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The project's asking rate next to the government ready reckoner rate, both per sq ft of carpet.
 * An exact zone rate shows one bar; a locality range shows the spread, labelled as a range.
 */
export function ReadyReckonerCompare({ rr, rateMin, rateMax }: { rr: ReadyReckonerView; rateMin: number; rateMax: number }) {
  const max = Math.max(rateMax, rr.kind === "exact" ? rr.perSqft : rr.maxPerSqft);
  const asking = rateMin === rateMax ? inrNumber(rateMin) : `${inrNumber(rateMin)} – ${inrNumber(rateMax)}`;
  const govt = rr.kind === "exact" ? inrNumber(rr.perSqft) : `${inrNumber(rr.minPerSqft)} – ${inrNumber(rr.maxPerSqft)}`;
  return (
    <div className="rounded-lg border border-line p-5" data-testid="ready-reckoner">
      <h3 className="flex items-center gap-2 text-lg">
        <Landmark className="size-5 text-navy" aria-hidden="true" />
        Government ready reckoner rate
      </h3>
      <ul className="mt-4 space-y-4">
        <li>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-slate">Asking price, per sq ft carpet</span>
            <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-navy-deep">{asking}</span>
          </div>
          <div className="relative mt-1.5 h-3 rounded-full bg-mist" aria-hidden="true">
            <div className="h-full rounded-full bg-navy/35" style={{ width: `${barPct(rateMax, max)}%` }} />
            <div className="absolute inset-y-0 left-0 rounded-full bg-navy" style={{ width: `${barPct(rateMin, max)}%` }} />
          </div>
        </li>
        <li>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-slate">
              {rr.kind === "exact" ? `Ready reckoner ${rr.year}, ${rr.zone}` : `Ready reckoner ${rr.year}, locality range`}
            </span>
            <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-basalt">{govt}</span>
          </div>
          <div className="relative mt-1.5 h-3 rounded-full bg-mist" aria-hidden="true">
            {rr.kind === "exact" ? (
              <div className="h-full rounded-full bg-gold" style={{ width: `${barPct(rr.perSqft, max)}%` }} />
            ) : (
              <div
                className="absolute inset-y-0 rounded-full bg-gold/60"
                style={{ left: `${barPct(rr.minPerSqft, max)}%`, width: `${barPct(rr.maxPerSqft, max) - barPct(rr.minPerSqft, max)}%` }}
              />
            )}
          </div>
        </li>
      </ul>
      <p className="mt-4 text-sm text-slate">
        {rr.kind === "exact" && rr.times !== null && rr.times > 0 && (
          <>The asking price starts at {rr.times} times the government rate. </>
        )}
        {rr.kind === "range" && (
          <>The exact rate depends on the project&apos;s survey number; we show the range for the locality until our team checks it. </>
        )}
        Stamp duty and registration are charged on the agreement value or the ready reckoner value, whichever is higher.
        The government rate is per sq m of built-up area; we convert it to carpet area (built-up taken as 1.2 × carpet), before any
        higher-floor premium.
      </p>
      <p className="mt-2 text-xs text-slate">
        Source: {rr.source}
        {rr.kind === "exact" && (
          <>
            : {inrNumber(rr.ratePerSqm)} per sq m built-up{rr.surveyNumbers ? `, ${rr.surveyNumbers}` : ""}; checked {dayLabel(rr.checkedOn)}.
          </>
        )}
      </p>
    </div>
  );
}
