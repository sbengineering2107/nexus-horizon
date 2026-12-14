import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@nh/ui";
import { getDeveloper, getProject, getProjectsInArea, getVisibleProjects } from "@/lib/projects/data";
import {
  bhkLabel,
  dayLabel,
  MAHARERA_URL,
  monthLabel,
  possessionLabel,
  possessionValue,
  priceRange,
  projectTitle,
  rateRange,
  STATUS_LABEL,
} from "@/lib/projects/format";
import { formatInr, formatInrShort } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { leadsEnabled } from "@/lib/leads/store";
import { callHref, whatsappChatHref } from "@/lib/cta";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { LeadForm } from "@/components/leads/lead-form";
import { ProjectCard } from "@/components/projects/project-card";
import { TrueCost } from "@/components/projects/true-cost";
import { AtAGlance, Takeaway } from "@/components/projects/decision";
import { Checklist } from "@/components/projects/checklist";
import { CommutePicker } from "@/components/projects/commute-picker";
import { checklistSteps, projectSignals, takeaways, type SectionId } from "@/lib/projects/signals";
import {
  AmenityGrid,
  DeliveryRecord,
  DensityMeter,
  FactTiles,
  FitCards,
  IconStat,
  KeyFacts,
  Meter,
  NearbyList,
  PointList,
  PriceBars,
  ProgressRing,
  ReraTimeline,
  RiskMeter,
  type FactTile,
  type KeyFact,
} from "@/components/projects/visuals";

type Props = { params: Promise<{ slug: string }> };

/** Projects added after a deploy get their page on first visit; unknown slugs are 404s. */
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getVisibleProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return {};
  return buildMetadata({
    title: projectTitle(p.name, p.areaName),
    description: `${p.name} by ${p.developerName} in ${p.areaName}, Pune: ${bhkLabel(p.bhks)} from ${formatInrShort(p.priceMin)}, ${rateRange(p)} per sq ft carpet. ${possessionLabel(p)}.`,
    path: `/projects/${p.slug}`,
  });
}

/** Delays across MahaRERA, for context next to a project's own record. */
const DELAY_CONTEXT = {
  text: "About 60% of MahaRERA-registered projects have passed a declared or revised completion date.",
  source: "https://www.moneylife.in/article/60-percentage-of-mahareraregistered-projects-have-crossed-declared-completion-dates-finds-data-analysis/82308.html",
  label: "Moneylife analysis, Nov 2026",
};

function Section({
  id,
  title,
  children,
  intro,
  takeaway,
}: {
  id: string;
  title: string;
  intro?: React.ReactNode;
  takeaway?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-line pt-10">
      <h2 id={`${id}-h`} className="text-2xl sm:text-[1.75rem]">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-2xl text-slate">{intro}</p>}
      <div className="mt-6">{children}</div>
      {takeaway && <Takeaway text={takeaway} />}
      {/* The checklist ticks this section once its end has been seen. */}
      <span data-check-end={id} aria-hidden="true" className="block h-px" />
    </section>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-slate">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums text-basalt">{value}</dd>
    </div>
  );
}

/** Today in India, for the "Today" marker on the MahaRERA timeline (pages refresh hourly). */
function todayIst(): string {
  return new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const [dev, inArea, all] = await Promise.all([getDeveloper(p.developer), getProjectsInArea(p.area), getVisibleProjects()]);
  const path = `/projects/${p.slug}`;
  const similar = inArea.filter((o) => o.slug !== p.slug).slice(0, 3);
  const others = similar.length ? similar : all.filter((o) => o.slug !== p.slug).slice(0, 3);
  const r = p.rera;
  const signals = projectSignals(p, all, dev);
  const steps = checklistSteps(p, Boolean(dev));
  const take: Partial<Record<SectionId, string>> = takeaways(p, dev);
  const keyFacts: KeyFact[] = [
    { icon: "price", label: "Price", value: priceRange(p) },
    { icon: "area", label: "Homes", value: `${bhkLabel(p.bhks)}, ${p.carpetMin}–${p.carpetMax} sq ft` },
    { icon: "possession", label: "Possession", value: possessionValue(p) },
    p.slip > 0
      ? { icon: "reraLate", label: "MahaRERA date", value: `Moved ${p.slip} months` }
      : { icon: "rera", label: "MahaRERA date", value: "On schedule" },
    { icon: "price", label: "₹/sq ft carpet", value: rateRange(p) },
    ...(p.booked !== null ? [{ icon: "booked" as const, label: "Flats booked", value: `${p.booked}%` }] : []),
  ];
  const factTiles: FactTile[] = [
    { icon: "land", label: "Land", value: `${p.building.landAcres} acres` },
    { icon: "towers", label: "Towers", value: p.building.towers },
    { icon: "floors", label: "Floors", value: p.building.floors },
    { icon: "flats", label: "Flats", value: p.building.units },
    ...(p.building.flatsPerFloor ? [{ icon: "perFloor" as const, label: "Flats per floor", value: p.building.flatsPerFloor }] : []),
    ...(p.building.liftsPerTower ? [{ icon: "lifts" as const, label: "Lifts per tower", value: p.building.liftsPerTower }] : []),
    ...(p.building.openSpacePct !== undefined
      ? [{ icon: "open" as const, label: "Open space", value: `${p.building.openSpacePct}% (developer)` }]
      : []),
  ];

  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "New projects", path: "/projects" },
          { name: p.name, path },
        ]}
      />

      <header className="mt-8">
        <div>
          <p className="text-slate">
            <Link href={`/pune/${p.area}`} className="underline-offset-4 hover:underline">
              {p.areaName}
            </Link>{" "}
            · {STATUS_LABEL[p.status]}
          </p>
          <h1 className="mt-1 text-4xl sm:text-5xl">{p.name}</h1>
          <p className="mt-2 text-lg text-slate">
            by{" "}
            {dev ? (
              <Link href={`/developers/${dev.slug}`} className="font-semibold text-navy underline-offset-4 hover:underline">
                {dev.name}
              </Link>
            ) : (
              p.developerName
            )}
          </p>
          <p className="mt-4 max-w-2xl text-lg text-basalt">{p.summary}</p>
          {p.sample && <p className="mt-3 inline-block rounded-md bg-mist px-3 py-1 text-sm text-slate">Sample project for preview: all names and figures are fictional.</p>}
        </div>
        <div className="mt-8">
          <KeyFacts facts={keyFacts} />
          <p className="mt-3 text-sm text-slate">
            MahaRERA no. <span className="font-semibold text-basalt">{r.numbers.join(", ")}</span>, checked {dayLabel(r.checkedOn)}
          </p>
        </div>
      </header>

      {p.images.length > 0 && (
        <div className={`mt-8 grid gap-3 ${p.images.length === 1 ? "" : "sm:grid-cols-3"}`}>
          {p.images.slice(0, 3).map((img, n) => (
            <Image
              key={n}
              src={img.url}
              width={img.width}
              height={img.height}
              alt={img.alt}
              priority={n === 0}
              sizes={p.images.length === 1 ? "(min-width: 1280px) 1200px, 100vw" : "(min-width: 640px) 33vw, 100vw"}
              quality={60}
              className={`w-full rounded-lg object-cover ${p.images.length === 1 ? "aspect-[21/9]" : "aspect-[4/3]"} ${n > 0 ? "hidden sm:block" : ""}`}
            />
          ))}
        </div>
      )}

      <div className="mt-12">
        <AtAGlance signals={signals} />
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_22rem]">
        {/* min-w-0 lets wide tables scroll inside their box instead of widening the page on phones. */}
        <div className="min-w-0 space-y-12">
          <Section id="our-take" title="Our take" intro={`Based on our site visit${p.siteVisitOn ? ` on ${dayLabel(p.siteVisitOn)}` : ""}, the developer's documents and MahaRERA.`}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-lg">Strengths</h3>
                <PointList items={p.take.strengths} tone="good" />
              </div>
              <div>
                <h3 className="text-lg">Things to watch</h3>
                <PointList items={p.take.watch} tone="watch" />
              </div>
            </div>
            <div className="mt-6">
              <FitCards bestFor={p.take.bestFor} notFor={p.take.notFor} />
            </div>
            <div className="mt-6 rounded-lg border border-line bg-white p-5">
              <RiskMeter level={p.take.delayRisk} note={p.take.delayRiskNote} />
            </div>
            <p className="mt-4 text-sm text-slate">
              {p.take.by}, reviewed {dayLabel(p.take.reviewedOn)}. Our opinion, given independently of the developer.
            </p>
            {p.partner && (
              <p className="mt-2 text-sm text-slate">
                We work with this developer as a channel partner. Every project on this site shows its MahaRERA record and our take the
                same way.
              </p>
            )}
          </Section>

          <Section
            id="maharera"
            title="MahaRERA record"
            takeaway={take.maharera}
            intro={
              <>
                As registered with MahaRERA, checked on {dayLabel(r.checkedOn)}.{" "}
                <a href={MAHARERA_URL} target="_blank" rel="noopener" className="font-semibold text-navy underline-offset-4 hover:underline">
                  Verify on MahaRERA
                </a>{" "}
                with the registration number.
              </>
            }
          >
            <ReraTimeline registeredOn={r.registeredOn} original={r.originalCompletion} current={r.currentCompletion} today={todayIst()} />
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {r.progressPct !== undefined && (
                <ProgressRing
                  pct={r.progressPct}
                  label="Construction progress"
                  note={r.progressAsOf ? `As reported to MahaRERA, ${dayLabel(r.progressAsOf)}` : "As reported to MahaRERA"}
                />
              )}
              {p.booked !== null && (
                <div className="self-center">
                  <Meter pct={p.booked} label="Flats booked" value={`${p.booked}% (${r.unitsBooked} of ${r.unitsTotal})`} />
                </div>
              )}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              <Fact label="Original completion date" value={monthLabel(r.originalCompletion)} />
              <Fact label="Current completion date" value={monthLabel(r.currentCompletion)} />
              <Fact
                label="Change"
                value={p.slip === 0 ? "None" : `Moved ${p.slip} month${p.slip === 1 ? "" : "s"}, ${r.extensions} extension${r.extensions === 1 ? "" : "s"}`}
              />
              {p.developerPossession && <Fact label="Developer's own target" value={monthLabel(p.developerPossession)} />}
              {r.registeredOn && <Fact label="Registered on" value={dayLabel(r.registeredOn)} />}
            </dl>
            {(r.complaints !== undefined || r.litigation !== undefined) && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {r.complaints !== undefined && (
                  <IconStat good={r.complaints === 0} label="Complaints on MahaRERA" value={r.complaints === 0 ? "None" : r.complaints} />
                )}
                {r.litigation !== undefined && <IconStat good={!r.litigation} label="Litigation declared" value={r.litigation ? "Yes" : "No"} />}
              </div>
            )}
            {p.slip > 0 && (
              <p className="mt-5 rounded-lg bg-paper p-4 text-[0.95rem] text-basalt">
                For context: {DELAY_CONTEXT.text}{" "}
                <a href={DELAY_CONTEXT.source} target="_blank" rel="noopener" className="text-navy underline underline-offset-2">
                  {DELAY_CONTEXT.label}
                </a>
                . Plan around the current MahaRERA date, not the developer&apos;s target.
              </p>
            )}
          </Section>

          <Section
            id="prices"
            title="Prices and flat types"
            takeaway={take.prices}
            intro={`Price as of ${dayLabel(p.prices.asOf)}. Source: ${p.prices.source}. Rates are per sq ft of RERA carpet area, so they compare fairly with other projects.`}
          >
            <PriceBars rows={p.prices.rows} />
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
              {p.prices.parking > 0 && <Fact label="Parking" value={formatInr(p.prices.parking)} />}
              {p.prices.otherCharges > 0 && <Fact label="Other charges" value={formatInr(p.prices.otherCharges)} />}
              {p.prices.maintenanceDeposit > 0 && <Fact label="Maintenance deposit" value={formatInr(p.prices.maintenanceDeposit)} />}
              {p.prices.maintenancePerMonth && <Fact label="Maintenance a month" value={formatInr(p.prices.maintenancePerMonth)} />}
            </dl>
            {p.brochure && (
              <p className="mt-5">
                <a href={p.brochure} target="_blank" rel="noopener" className="font-semibold text-navy underline-offset-4 hover:underline">
                  Download the brochure
                </a>{" "}
                <span className="text-sm text-slate">(no form, no sign-up)</span>
              </p>
            )}
          </Section>

          <Section id="true-cost" title="True cost" takeaway={take["true-cost"]} intro="What you pay in total to get the keys, for the flat type you pick.">
            <TrueCost
              rows={p.prices.rows}
              parking={p.prices.parking}
              otherCharges={p.prices.otherCharges}
              maintenanceDeposit={p.prices.maintenanceDeposit}
              status={p.status}
              civicBody={p.civicBody}
            />
          </Section>

          {p.commute && (
            <Section
              id="location"
              title="Location and commute"
              takeaway={take.location}
              intro={`Drive times on a weekday at 9 am, recorded ${dayLabel(p.commute.recordedOn)}. ${p.address}.`}
            >
              <CommutePicker items={p.commute.items} />
              <div className="mt-6">
                <NearbyList metro={p.nearby.metro} schools={p.nearby.schools} hospitals={p.nearby.hospitals} />
              </div>
              <p className="mt-4 text-sm">
                <Link href={`/pune/${p.area}`} className="font-semibold text-navy underline-offset-4 hover:underline">
                  Read our {p.areaName} area guide
                </Link>
              </p>
            </Section>
          )}

          <Section id="facts" title="Project facts" takeaway={take.facts}>
            <FactTiles tiles={factTiles} />
            {p.densityPerAcre !== null && (
              <div className="mt-5">
                <DensityMeter perAcre={p.densityPerAcre} />
              </div>
            )}
            {p.amenities.length > 0 && (
              <div className="mt-8">
                <AmenityGrid groups={p.amenities} />
              </div>
            )}
            {p.banks.length > 0 && <p className="mt-6 text-basalt">Home loans approved by: {p.banks.join(", ")}.</p>}
          </Section>

          {dev && (
            <Section id="developer" title={`About ${dev.name}`} takeaway={take.developer}>
              <p className="max-w-2xl text-basalt">{dev.about}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {dev.founded && <Fact label="Founded" value={dev.founded} />}
                {dev.pune && <Fact label="Pune projects completed" value={dev.pune.completed} />}
                {dev.pune && <Fact label="Ongoing" value={dev.pune.ongoing} />}
              </dl>
              {dev.deliveries.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg">Past projects: promised vs completed</h3>
                  <div className="mt-3">
                    <DeliveryRecord deliveries={dev.deliveries.slice(-3)} />
                  </div>
                </div>
              )}
              <p className="mt-4">
                <Link href={`/developers/${dev.slug}`} className="font-semibold text-navy underline-offset-4 hover:underline">
                  See {dev.name}&apos;s delivery record
                </Link>
              </p>
            </Section>
          )}
        </div>

        <aside className="flex flex-col gap-5">
          <div id="visit" className="scroll-mt-24 rounded-xl border border-line bg-white p-6">
            <h2 className="text-xl">Visit {p.name} with an advisor</h2>
            <p className="mt-2 text-[0.95rem] text-slate">
              Free site visit, no charge to you. One advisor calls you; we never share your number.
            </p>
            <div className="mt-5">
              {leadsEnabled() ? (
                <LeadForm formType="site-visit" sourcePage={path} project={p.slug} label="Book a free site visit" submitLabel="Book a free site visit" compact />
              ) : null}
            </div>
            <div className="mt-5 flex gap-3 border-t border-line pt-4">
              <a href={callHref} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-navy font-semibold text-navy hover:bg-mist">
                Call
              </a>
              <a
                href={whatsappChatHref(path)}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-navy font-semibold text-navy hover:bg-mist"
              >
                WhatsApp
              </a>
            </div>
          </div>
          <div className="lg:sticky lg:top-24">
            <Checklist steps={steps} />
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="similar-h" className="mt-16 border-t border-line pt-10">
          <h2 id="similar-h" className="text-2xl sm:text-[1.75rem]">
            {similar.length ? `Other projects in ${p.areaName}` : "Other projects"}
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <ProjectCard key={o.slug} p={o} headingLevel={3} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
