import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@nh/ui";
import { getVisibleProjects, projectsEnabled } from "@/lib/projects/data";
import { allInCost } from "@/lib/projects/calc";
import { bhkLabel, monthLabel, possessionValue, priceRange, rateRange } from "@/lib/projects/format";
import { formatInrShort } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { CompareTable, type CompareRow } from "@/components/projects/compare-table";
import type { ProjectView } from "@/lib/projects/types";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Compare Pune Projects Side by Side",
    description: "Compare up to three Pune projects on carpet-area price, true cost, MahaRERA record, density, commute and our take.",
    path: "/projects/compare",
  }),
  // Each comparison is a combination of other pages; keep it out of search results.
  robots: { index: false, follow: true },
};

/** True cost of the cheapest flat still available, bought by a man or jointly. */
function cheapestAllIn(p: ProjectView): string {
  const rows = p.prices.rows.filter((r) => !r.soldOut);
  const row = [...(rows.length ? rows : p.prices.rows)].sort((a, b) => a.price - b.price)[0]!;
  const c = allInCost({
    price: row.price,
    carpetSqft: row.carpetSqft,
    parking: p.prices.parking,
    otherCharges: p.prices.otherCharges,
    maintenanceDeposit: p.prices.maintenanceDeposit,
    status: p.status,
    civicBody: p.civicBody,
    buyer: "man-or-joint",
  });
  return `${formatInrShort(c.total)} (${row.label})`;
}

function buildRows(list: ProjectView[]): CompareRow[] {
  const row = (label: string, f: (p: ProjectView) => string | undefined): CompareRow => ({
    label,
    values: Object.fromEntries(list.flatMap((p) => (f(p) === undefined ? [] : [[p.slug, f(p)!]]))),
  });
  return [
    row("Area", (p) => p.areaName),
    row("Developer", (p) => p.developerName),
    row("Price", priceRange),
    row("₹/sq ft carpet", rateRange),
    row("Homes", (p) => `${bhkLabel(p.bhks)}, ${p.carpetMin}–${p.carpetMax} sq ft`),
    row("True cost, cheapest flat", cheapestAllIn),
    row("Possession", possessionValue),
    row("MahaRERA date", (p) =>
      p.slip === null || !p.rera.currentCompletion
        ? "Awaiting check"
        : p.slip === 0
          ? `On its date (${monthLabel(p.rera.currentCompletion)})`
          : `Moved ${p.slip} months, to ${monthLabel(p.rera.currentCompletion)}`,
    ),
    row("Flats booked", (p) => (p.booked === null ? undefined : `${p.booked}%`)),
    row("Complaints on MahaRERA", (p) => (p.rera.complaints === undefined ? undefined : String(p.rera.complaints))),
    row("Flats per acre", (p) => (p.densityPerAcre === null ? undefined : String(p.densityPerAcre))),
    row("Open space", (p) => (p.building?.openSpacePct === undefined ? undefined : `${p.building.openSpacePct}% (developer's figure)`)),
    row("Commute at 9 am", (p) => p.commute?.items.map((c) => `${c.to}: ${c.minutes} min`).join("; ")),
    row("Delay risk (our view)", (p) => (p.take ? `${p.take.delayRisk[0]!.toUpperCase()}${p.take.delayRisk.slice(1)}` : undefined)),
    row("Main strength", (p) => p.take?.strengths[0]),
    row("Main thing to watch", (p) => p.take?.watch[0]),
  ];
}

export default async function ComparePage() {
  if (!(await projectsEnabled())) notFound();
  const list = await getVisibleProjects();
  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "New projects", path: "/projects" },
          { name: "Compare", path: "/projects/compare" },
        ]}
      />
      <h1 className="mt-8 text-4xl sm:text-5xl">Compare projects</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate">
        Up to three projects side by side, on the figures that matter: price per sq ft of carpet area, what you pay in total, and how
        each project is doing on MahaRERA.
      </p>
      <div className="mt-10">
        <Suspense>
          <CompareTable projects={list.map((p) => ({ slug: p.slug, name: p.name }))} rows={buildRows(list)} />
        </Suspense>
      </div>
    </Container>
  );
}
