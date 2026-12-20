import type { Metadata } from "next";
import { getAreas } from "@/lib/content/areas";
import { buildMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/shared/page-header";
import { CtaBand } from "@/components/shared/cta-band";
import { AreaFinder } from "@/components/areas/area-finder";
import { RouteLink } from "@/components/shared/links";

export const metadata: Metadata = buildMetadata({
  title: "Pune Area Guides: West and East Pune Micro-Markets",
  description:
    "Guides to 28 Pune areas, from Baner, Hinjewadi and Wakad to Kharadi, Viman Nagar and Hadapsar: connectivity, local body and who each area suits.",
  path: "/pune",
});

const COMPARISONS = [
  { href: "/blog/baner-vs-wakad", label: "Compare Baner and Wakad" },
  { href: "/blog/hinjewadi-vs-kharadi-for-it-professionals", label: "Compare Hinjewadi and Kharadi" },
];

export default function PuneHubPage() {
  const areas = getAreas().map((a) => ({ slug: a.slug, name: a.name, zone: a.zone, note: a.knownFor[0] ?? a.summary }));
  return (
    <>
      <PageHeader
        warm
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Pune areas", path: "/pune" },
        ]}
        title="Pune area guides"
        lead="Where each micro-market sits, how it connects to work and the airport, and who it tends to suit. Pick an area to read its guide, or ask us about current options there."
      >
        <div className="mt-6">
          <p className="text-slate">Comparing two areas?</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {COMPARISONS.map((c) => (
              <li key={c.href} className="max-w-full">
                <RouteLink href={c.href}>{c.label}</RouteLink>
              </li>
            ))}
          </ul>
        </div>
      </PageHeader>
      <div className="nh-wrap nh-section">
        <AreaFinder areas={areas} />
      </div>
      <CtaBand
        pagePath="/pune"
        heading="Not sure which area fits?"
        text="Tell us where you work, your budget and what matters at home. We'll suggest two or three areas to look at first."
      />
    </>
  );
}
