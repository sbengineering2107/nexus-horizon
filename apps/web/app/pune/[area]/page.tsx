import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { areaFaqs, getArea, getAreas, ZONES } from "@/lib/content/areas";
import { getServices } from "@/lib/content/services";
import { buildMetadata } from "@/lib/seo/metadata";
import { placeJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/shared/page-header";
import { FaqList } from "@/components/shared/faq-list";
import { getPostsByCategory, postsRelatedTo } from "@/lib/content/blog";
import { consultationHref } from "@/lib/cta";
import { leadsEnabled } from "@/lib/leads/store";
import { RelatedGuides } from "@/components/blog/related-guides";
import { getProjectsInArea, unlistedMode } from "@/lib/projects/data";
import { ProjectCard } from "@/components/projects/project-card";
import { Icon } from "@/components/shared/icons";
import { NextLink, RouteLink } from "@/components/shared/links";
import { guideAction } from "@/lib/content/guide-actions";

type Props = { params: Promise<{ area: string }> };

/**
 * true, not false: with false, refreshing pages on demand (after a project import or publish) turns
 * these pre-built pages into 404s. Unknown slugs still get notFound() below.
 */
export const dynamicParams = true;

export function generateStaticParams() {
  return getAreas().map((a) => ({ area: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArea((await params).area);
  if (!a) return {};
  return buildMetadata({
    title: `${a.name}, Pune: Area Guide for Home Buyers`,
    description: `${a.summary} Connectivity, who it suits, and property advice in ${a.name}.`.slice(0, 160),
    path: `/pune/${a.slug}`,
  });
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const SERVICE_PHRASE: Record<string, (area: string) => string> = {
  "new-projects": (n) => `New projects in ${n}`,
  "ready-to-move": (n) => `Ready-to-move flats in ${n}`,
  resale: (n) => `Resale flats in ${n}`,
  commercial: (n) => `Office and commercial space in ${n}`,
};

/**
 * Area guide (redesign guide section 07): breadcrumb, region, H1 and summary; who it suits; what
 * it is known for beside how it connects; the local body and stamp duty notice (each area keeps
 * its own wording, and areas outside the municipal corporations keep their caveat) before any
 * calculator link; services for the area; FAQs; review date and sources; then comparisons.
 */
export default async function AreaPage({ params }: Props) {
  const a = getArea((await params).area);
  if (!a) notFound();
  // No links from area pages while the listings are unlisted.
  const areaProjects = unlistedMode() ? [] : await getProjectsInArea(a.slug);
  const path = `/pune/${a.slug}`;
  const zone = ZONES.find((z) => z.id === a.zone)!;
  const nearby = a.nearby.map((s) => getArea(s)).filter((x): x is NonNullable<typeof x> => x !== null);
  const municipal = a.civicBody === "PMC" || a.civicBody === "PCMC";
  const comparisons = getPostsByCategory("area-comparisons").filter((p) => p.related.areas.includes(a.slug));
  const discuss = leadsEnabled() ? { href: "/contact", external: false } : { href: consultationHref(path), external: true };

  return (
    <>
      <JsonLd data={placeJsonLd({ name: a.name, summary: a.summary, path })} />
      <PageHeader
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Pune areas", path: "/pune" },
          { name: a.name, path },
        ]}
        eyebrow={zone.name}
        title={`${a.name}, Pune: area guide`}
        lead={a.summary}
      >
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {discuss.external ? (
            <a href={discuss.href} target="_blank" rel="noopener" data-primary-cta className="nh-btn nh-btn-primary">
              Discuss {a.name}
              <Icon name="right" />
            </a>
          ) : (
            <Link href={discuss.href} data-primary-cta className="nh-btn nh-btn-primary">
              Discuss {a.name}
              <Icon name="right" />
            </Link>
          )}
          {comparisons.map((c) => (
            <RouteLink key={c.slug} href={`/blog/${c.slug}`}>
              {guideAction(c.slug)}
            </RouteLink>
          ))}
        </div>
      </PageHeader>

      <div className="nh-wrap nh-section">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,var(--nh-read))_minmax(16.25rem,19rem)] lg:justify-start lg:gap-8">
          <article className="min-w-0">
            <section aria-labelledby="suits-heading">
              <h2 id="suits-heading" className="t-h2">
                Who {a.name} suits
              </h2>
              <p className="mt-3 text-[1.0625rem] leading-7">{a.suits}</p>
            </section>

            <div className="mt-8 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17.5rem),1fr))]">
              <section aria-labelledby="known-heading" className="nh-card">
                <h2 id="known-heading" className="t-h3">
                  What {a.name} is known for
                </h2>
                <ul className="mt-3 space-y-2 text-slate">
                  {a.knownFor.map((k) => (
                    <li key={k} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-navy" />
                      {k}
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="travel-heading" className="nh-card">
                <h2 id="travel-heading" className="t-h3">
                  Getting around
                </h2>
                <ul className="mt-3 space-y-2 text-slate">
                  {a.connectivity.map((c) => (
                    <li key={c} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      {c}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section aria-labelledby="civic-heading" data-civic={a.civicBody} className="nh-notice mt-8">
              <h2 id="civic-heading" className="t-h3">
                Local body and stamp duty
              </h2>
              <p className="mt-2">{a.civicNote}</p>
              <p className="mt-3">
                {municipal ? (
                  <>
                    As a municipal area, the{" "}
                    <Link href="/calculators/stamp-duty-calculator" className="nh-link font-semibold">
                      Pune stamp duty calculator
                    </Link>{" "}
                    rates apply.
                  </>
                ) : (
                  <>
                    Stamp duty outside municipal limits can differ from the{" "}
                    <Link href="/calculators/stamp-duty-calculator" className="nh-link font-semibold">
                      municipal rates in our calculator
                    </Link>
                    ; confirm with the sub-registrar for a specific property.
                  </>
                )}
              </p>
            </section>

            <section aria-labelledby="area-services" className="mt-12">
              <h2 id="area-services" className="t-h2">
                How we help in {a.name}
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {getServices().map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/services/${s.slug}`}
                      className="flex h-full min-h-14 min-w-0 items-center justify-between gap-4 [overflow-wrap:anywhere] rounded-lg border border-line bg-white px-4 py-3 font-semibold text-navy transition-colors duration-150 hover:border-field"
                    >
                      {SERVICE_PHRASE[s.slug]?.(a.name) ?? s.title}
                      <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4 shrink-0 text-teal" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M7 4l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {areaProjects.length > 0 && (
              <section aria-labelledby="area-projects" className="mt-12">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 id="area-projects" className="t-h2">
                    New projects in {a.name}
                  </h2>
                  <Link href={`/projects?area=${a.slug}`} className="nh-link font-semibold">
                    See all projects in {a.name}
                  </Link>
                </div>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  {areaProjects.slice(0, 4).map((p) => (
                    <ProjectCard key={p.slug} p={p} headingLevel={3} />
                  ))}
                </div>
              </section>
            )}

            <div className="mt-12">
              <FaqList faqs={areaFaqs(a)} heading={`${a.name}: frequently asked questions`} />
            </div>

            <div className="t-meta mt-8 text-slate">
              <p>
                Last reviewed <time dateTime={a.updated}>{dateFmt.format(new Date(a.updated))}</time>.
              </p>
              <p className="mt-2 font-semibold text-navy">Sources</p>
              <ul className="mt-1 space-y-1">
                {a.sources.map((src) => (
                  <li key={src}>
                    <a href={src} className="nh-link" rel="noopener nofollow" target="_blank">
                      {new URL(src).hostname.replace(/^www\./, "")}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <aside aria-label="Related" className="min-w-0 space-y-8 lg:border-l lg:border-line lg:pl-8">
            <nav aria-label="Nearby areas">
              <h2 className="t-label text-slate">Nearby areas</h2>
              <ul className="mt-3 space-y-2">
                {nearby.map((n) => (
                  <li key={n.slug}>
                    <Link href={`/pune/${n.slug}`} className="nh-link">
                      {n.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <NextLink href="/pune" className="mt-3 text-sm">
                All Pune areas
              </NextLink>
            </nav>
            <RelatedGuides posts={postsRelatedTo({ area: a.slug })} />
          </aside>
        </div>
      </div>
    </>
  );
}
