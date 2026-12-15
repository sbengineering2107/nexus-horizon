import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@nh/ui";
import { getAreas } from "@/lib/content/areas";
import { getDevelopers, getVisibleProjects, projectsEnabled, unlistedMode } from "@/lib/projects/data";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ProjectsBrowser, type BrowserProject } from "@/components/projects/projects-browser";

export const metadata: Metadata = buildMetadata({
  title: "New Projects in Pune, Checked on MahaRERA",
  description:
    "New and ready projects in Pune with prices on carpet area, MahaRERA dates checked by our team, and an advisor's honest take on each. Free site visits.",
  path: "/projects",
  noindex: unlistedMode(),
});

/** Only what the listing needs, so the page doesn't ship every project's full write-up. */
async function forBrowser(): Promise<BrowserProject[]> {
  return (await getVisibleProjects()).map((p) => ({
    slug: p.slug,
    name: p.name,
    developer: p.developer,
    developerName: p.developerName,
    area: p.area,
    areaName: p.areaName,
    status: p.status,
    partner: p.partner,
    rera: { numbers: p.rera.numbers },
    towers: p.towers.map((t) => ({ name: t.name, status: t.status, reraNumber: t.reraNumber })),
    possession: p.possession,
    possessionLatest: p.possessionLatest,
    priceMin: p.priceMin,
    priceMax: p.priceMax,
    rateMin: p.rateMin,
    rateMax: p.rateMax,
    bhks: p.bhks,
    carpetMin: p.carpetMin,
    carpetMax: p.carpetMax,
    slip: p.slip,
    booked: p.booked,
    images: p.images.slice(0, 1),
    prices: { rows: p.prices.rows.map(({ bhk, price, soldOut }) => ({ bhk, price, soldOut })) },
  }));
}

export default async function ProjectsPage() {
  if (!(await projectsEnabled())) notFound();
  const [projects, developers] = await Promise.all([forBrowser(), getDevelopers()]);
  return (
    <Container className="py-12 sm:py-16">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "New projects", path: "/projects" }]} />
      <div className="mt-8 max-w-3xl">
        <h1 className="text-4xl sm:text-5xl">New projects in Pune</h1>
        <p className="mt-4 text-lg text-slate">
          {projects.length} {projects.length === 1 ? "project" : "projects"} with prices on carpet area, the MahaRERA record
          once we have checked it, and our honest take where we have visited. Brochures and price sheets are never behind a
          form, and site visits with an advisor are free.
        </p>
      </div>
      <div className="mt-10">
        <Suspense>
          <ProjectsBrowser
            projects={projects}
            areas={getAreas().map((a) => ({ value: a.slug, label: a.name }))}
            developers={developers.map((d) => ({ value: d.slug, label: d.name }))}
          />
        </Suspense>
      </div>
    </Container>
  );
}
