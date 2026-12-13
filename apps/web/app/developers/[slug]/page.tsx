import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@nh/ui";
import { getDeveloper, getDeveloperProjects, getDevelopers } from "@/lib/projects/data";
import { monthsSlipped } from "@/lib/projects/calc";
import { dayLabel, monthLabel } from "@/lib/projects/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ProjectCard } from "@/components/projects/project-card";

type Props = { params: Promise<{ slug: string }> };

/** Developers added after a deploy get their page on first visit; unknown slugs are 404s. */
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getDevelopers()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getDeveloper((await params).slug);
  if (!d) return {};
  return buildMetadata({
    title: [`${d.name}: Pune Projects and Delivery Record`, `${d.name}: Pune Projects`].find((t) => t.length <= 60) ?? d.name,
    description: `${d.name}'s projects in Pune, checked on MahaRERA: promised vs actual completion dates of past projects, current projects and our view.`,
    path: `/developers/${d.slug}`,
  });
}

function lateness(promised: string, delivered?: string): string {
  if (!delivered) return "Not yet delivered";
  const m = monthsSlipped(promised, delivered);
  return m === 0 ? "On time" : `${m} month${m === 1 ? "" : "s"} late`;
}

export default async function DeveloperPage({ params }: Props) {
  const d = await getDeveloper((await params).slug);
  if (!d) notFound();
  const projects = await getDeveloperProjects(d.slug);
  const delivered = d.deliveries.filter((x) => x.delivered);
  const onTime = delivered.filter((x) => monthsSlipped(x.promised, x.delivered!) <= 3).length;

  return (
    <Container className="py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "New projects", path: "/projects" },
          { name: d.name, path: `/developers/${d.slug}` },
        ]}
      />
      <div className="mt-8 max-w-3xl">
        <p className="text-slate">Developer</p>
        <h1 className="mt-1 text-4xl sm:text-5xl">{d.name}</h1>
        <p className="mt-4 text-lg text-basalt">{d.about}</p>
        {d.sample && <p className="mt-3 inline-block rounded-md bg-mist px-3 py-1 text-sm text-slate">Sample developer for preview: all names and figures are fictional.</p>}
      </div>

      <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-6 rounded-xl border border-line bg-white p-6 sm:grid-cols-4">
        {d.founded && (
          <div>
            <dt className="text-sm text-slate">Founded</dt>
            <dd className="mt-0.5 text-xl font-semibold tabular-nums">{d.founded}</dd>
          </div>
        )}
        {d.pune && (
          <>
            <div>
              <dt className="text-sm text-slate">Pune projects completed</dt>
              <dd className="mt-0.5 text-xl font-semibold tabular-nums">{d.pune.completed}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate">Ongoing</dt>
              <dd className="mt-0.5 text-xl font-semibold tabular-nums">{d.pune.ongoing}</dd>
            </div>
          </>
        )}
        {delivered.length > 0 && (
          <div>
            <dt className="text-sm text-slate">Delivered within 3 months of date</dt>
            <dd className="mt-0.5 text-xl font-semibold tabular-nums">
              {onTime} of {delivered.length}
            </dd>
          </div>
        )}
      </dl>

      {d.deliveries.length > 0 && (
        <section aria-labelledby="delivery-h" className="mt-12 max-w-3xl">
          <h2 id="delivery-h" className="text-2xl sm:text-[1.75rem]">
            Delivery record
          </h2>
          <p className="mt-2 text-slate">Past Pune projects: the completion date promised to MahaRERA against when the project was actually completed.</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-[0.95rem]">
              <thead>
                <tr className="border-b border-line text-left text-sm text-slate">
                  <th scope="col" className="py-2 pr-4 font-semibold">Project</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Promised</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Completed</th>
                  <th scope="col" className="py-2 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {d.deliveries.map((x) => (
                  <tr key={x.project} className="border-b border-line">
                    <th scope="row" className="py-2.5 pr-4 text-left font-normal">{x.project}</th>
                    <td className="py-2.5 pr-4 tabular-nums">{monthLabel(x.promised)}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{x.delivered ? monthLabel(x.delivered) : "–"}</td>
                    <td className="py-2.5">{lateness(x.promised, x.delivered)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {d.ourView && (
        <section aria-labelledby="view-h" className="mt-12 max-w-3xl">
          <h2 id="view-h" className="text-2xl sm:text-[1.75rem]">
            Our view
          </h2>
          <p className="mt-3 text-basalt">{d.ourView}</p>
          <p className="mt-2 text-sm text-slate">Nexus Horizon team, updated {dayLabel(d.updated)}.</p>
        </section>
      )}

      {projects.length > 0 && (
        <section aria-labelledby="dev-projects-h" className="mt-12">
          <h2 id="dev-projects-h" className="text-2xl sm:text-[1.75rem]">
            {d.name} projects we cover
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.slug} p={p} headingLevel={3} />
            ))}
          </div>
        </section>
      )}

      <p className="mt-12 text-sm text-slate">
        Figures from MahaRERA and the developer, checked by our team. <Link href="/projects" className="text-navy underline underline-offset-2">All projects</Link>
      </p>
    </Container>
  );
}
