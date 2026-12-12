import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@nh/ui";
import { getDeveloper, getProject, getProjectsInArea, getVisibleProjects } from "@/lib/projects/data";
import {
  bhkLabel,
  dayLabel,
  inrNumber,
  MAHARERA_URL,
  monthLabel,
  possessionLabel,
  possessionValue,
  priceRange,
  rateRange,
  STATUS_LABEL,
} from "@/lib/projects/format";
import { carpetRate } from "@/lib/projects/calc";
import { formatInr, formatInrShort } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { leadsEnabled } from "@/lib/leads/store";
import { callHref, whatsappChatHref } from "@/lib/cta";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { LeadForm } from "@/components/leads/lead-form";
import { ProjectCard } from "@/components/projects/project-card";
import { TrueCost } from "@/components/projects/true-cost";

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
    title: `${p.name}, ${p.areaName}: Prices, MahaRERA Record and Our Take`,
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

function Section({ id, title, children, intro }: { id: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-line pt-10">
      <h2 id={`${id}-h`} className="text-2xl sm:text-[1.75rem]">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-2xl text-slate">{intro}</p>}
      <div className="mt-6">{children}</div>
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

const RISK_LABEL = { low: "Low", medium: "Medium", high: "High" } as const;

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const [dev, inArea, all] = await Promise.all([getDeveloper(p.developer), getProjectsInArea(p.area), getVisibleProjects()]);
  const path = `/projects/${p.slug}`;
  const similar = inArea.filter((o) => o.slug !== p.slug).slice(0, 3);
  const others = similar.length ? similar : all.filter((o) => o.slug !== p.slug).slice(0, 3);
  const r = p.rera;

  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "New projects", path: "/projects" },
          { name: p.name, path },
        ]}
      />

      <header className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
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
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl border border-line bg-white p-6">
          <Fact label="Price" value={priceRange(p)} />
          <Fact label="₹/sq ft carpet" value={rateRange(p)} />
          <Fact label="Homes" value={`${bhkLabel(p.bhks)}, ${p.carpetMin}–${p.carpetMax} sq ft`} />
          <Fact label="Possession" value={possessionValue(p)} />
          <Fact label="MahaRERA no." value={r.numbers.join(", ")} />
          <Fact label="Checked on" value={dayLabel(r.checkedOn)} />
        </dl>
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

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_22rem]">
        {/* min-w-0 lets wide tables scroll inside their box instead of widening the page on phones. */}
        <div className="min-w-0 space-y-12">
          <Section id="our-take" title="Our take" intro={`Based on our site visit${p.siteVisitOn ? ` on ${dayLabel(p.siteVisitOn)}` : ""}, the developer's documents and MahaRERA.`}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-lg">Strengths</h3>
                <ul className="mt-3 space-y-2">
                  {p.take.strengths.map((s) => (
                    <li key={s} className="flex gap-2.5 text-basalt">
                      <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-700" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-lg">Things to watch</h3>
                <ul className="mt-3 space-y-2">
                  {p.take.watch.map((s) => (
                    <li key={s} className="flex gap-2.5 text-basalt">
                      <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <dl className="mt-6 grid gap-4 rounded-lg bg-paper p-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-semibold text-basalt">Best for</dt>
                <dd className="mt-1 text-basalt">{p.take.bestFor}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-basalt">Not for</dt>
                <dd className="mt-1 text-basalt">{p.take.notFor}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-semibold text-basalt">Delay risk: {RISK_LABEL[p.take.delayRisk]}</dt>
                <dd className="mt-1 text-basalt">{p.take.delayRiskNote}</dd>
              </div>
            </dl>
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
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              <Fact label="Original completion date" value={monthLabel(r.originalCompletion)} />
              <Fact label="Current completion date" value={monthLabel(r.currentCompletion)} />
              <Fact
                label="Change"
                value={p.slip === 0 ? "None" : `Moved ${p.slip} month${p.slip === 1 ? "" : "s"}, ${r.extensions} extension${r.extensions === 1 ? "" : "s"}`}
              />
              {p.developerPossession && <Fact label="Developer's own target" value={monthLabel(p.developerPossession)} />}
              {r.progressPct !== undefined && (
                <Fact label="Construction" value={`${r.progressPct}%${r.progressAsOf ? ` (as of ${dayLabel(r.progressAsOf)})` : ""}`} />
              )}
              {p.booked !== null && <Fact label="Flats booked" value={`${p.booked}% (${r.unitsBooked} of ${r.unitsTotal})`} />}
              {r.complaints !== undefined && <Fact label="Complaints on MahaRERA" value={r.complaints} />}
              {r.litigation !== undefined && <Fact label="Litigation declared" value={r.litigation ? "Yes" : "No"} />}
              {r.registeredOn && <Fact label="Registered on" value={dayLabel(r.registeredOn)} />}
            </dl>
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
            intro={`Price as of ${dayLabel(p.prices.asOf)}. Source: ${p.prices.source}. Rates are per sq ft of RERA carpet area, so they compare fairly with other projects.`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] text-[0.95rem]">
                <thead>
                  <tr className="border-b border-line text-left text-sm text-slate">
                    <th scope="col" className="py-2 pr-4 font-semibold">Flat type</th>
                    <th scope="col" className="py-2 pr-4 text-right font-semibold">Carpet area</th>
                    <th scope="col" className="py-2 pr-4 text-right font-semibold">Price</th>
                    <th scope="col" className="py-2 text-right font-semibold">₹/sq ft carpet</th>
                  </tr>
                </thead>
                <tbody>
                  {p.prices.rows.map((row) => (
                    <tr key={row.label} className="border-b border-line">
                      <th scope="row" className="py-2.5 pr-4 text-left font-normal text-basalt">
                        {row.label}
                        {row.soldOut && <span className="ml-2 rounded bg-mist px-1.5 py-0.5 text-xs text-slate">Sold out</span>}
                      </th>
                      <td className="py-2.5 pr-4 text-right tabular-nums">{row.carpetSqft} sq ft</td>
                      <td className="py-2.5 pr-4 text-right tabular-nums">{formatInrShort(row.price)}</td>
                      <td className="py-2.5 text-right tabular-nums">{inrNumber(carpetRate(row.price, row.carpetSqft)!)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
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

          <Section id="true-cost" title="True cost" intro="What you pay in total to get the keys, for the flat type you pick.">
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
              intro={`Drive times on a weekday at 9 am, recorded ${dayLabel(p.commute.recordedOn)}. ${p.address}.`}
            >
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.commute.items.map((c) => (
                  <li key={c.to} className="flex items-baseline justify-between gap-4 rounded-lg border border-line bg-white px-4 py-3">
                    <span className="text-basalt">{c.to}</span>
                    <span className="font-semibold tabular-nums text-basalt">
                      {c.minutes} min {c.mode === "metro" ? "by metro" : "by car"}
                    </span>
                  </li>
                ))}
              </ul>
              {(p.nearby.metro || p.nearby.schools.length > 0 || p.nearby.hospitals.length > 0) && (
                <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                  {p.nearby.metro && <Fact label="Nearest metro" value={p.nearby.metro} />}
                  {p.nearby.schools.length > 0 && <Fact label="Schools nearby" value={p.nearby.schools.join(", ")} />}
                  {p.nearby.hospitals.length > 0 && <Fact label="Hospitals nearby" value={p.nearby.hospitals.join(", ")} />}
                </dl>
              )}
              <p className="mt-4 text-sm">
                <Link href={`/pune/${p.area}`} className="font-semibold text-navy underline-offset-4 hover:underline">
                  Read our {p.areaName} area guide
                </Link>
              </p>
            </Section>
          )}

          <Section id="facts" title="Project facts">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              <Fact label="Land" value={`${p.building.landAcres} acres`} />
              <Fact label="Towers" value={p.building.towers} />
              <Fact label="Floors" value={p.building.floors} />
              <Fact label="Flats" value={p.building.units} />
              {p.densityPerAcre !== null && <Fact label="Flats per acre" value={p.densityPerAcre} />}
              {p.building.flatsPerFloor && <Fact label="Flats per floor" value={p.building.flatsPerFloor} />}
              {p.building.liftsPerTower && <Fact label="Lifts per tower" value={p.building.liftsPerTower} />}
              {p.building.openSpacePct !== undefined && <Fact label="Open space (developer's figure)" value={`${p.building.openSpacePct}%`} />}
            </dl>
            {p.amenities.length > 0 && (
              <div className="mt-8 grid gap-6 sm:grid-cols-3">
                {p.amenities.map((g) => (
                  <div key={g.group}>
                    <h3 className="text-lg">{g.group}</h3>
                    <ul className="mt-2 space-y-1 text-basalt">
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            {p.banks.length > 0 && <p className="mt-6 text-basalt">Home loans approved by: {p.banks.join(", ")}.</p>}
          </Section>

          {dev && (
            <Section id="developer" title={`About ${dev.name}`}>
              <p className="max-w-2xl text-basalt">{dev.about}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {dev.founded && <Fact label="Founded" value={dev.founded} />}
                {dev.pune && <Fact label="Pune projects completed" value={dev.pune.completed} />}
                {dev.pune && <Fact label="Ongoing" value={dev.pune.ongoing} />}
              </dl>
              <p className="mt-4">
                <Link href={`/developers/${dev.slug}`} className="font-semibold text-navy underline-offset-4 hover:underline">
                  See {dev.name}&apos;s delivery record
                </Link>
              </p>
            </Section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-line bg-white p-6">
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
