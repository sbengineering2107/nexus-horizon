import { Boundary } from "@/components/shared/links";
import Link from "next/link";
import { Container } from "@nh/ui";
import { ProjectCard } from "@/components/projects/project-card";
import { JsonLd } from "@/components/seo/json-ld";
import { featuredProjects } from "@/lib/projects/data";
import { siteConfig } from "@/site.config";
import { ProjectsTrack } from "./projects-track";

/**
 * "New projects in Pune" on the home page: a swipeable row of published projects. Shows nothing
 * while the project pages are unlisted (PROJECTS_UNLISTED=1), so it appears by itself on going public.
 */
export async function NewProjects() {
  const projects = await featuredProjects();
  if (projects.length === 0) return null;
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "New projects in Pune",
    itemListElement: projects.map((p, n) => ({
      "@type": "ListItem",
      position: n + 1,
      url: `${siteConfig.url}/projects/${p.slug}`,
      name: p.name,
    })),
  };
  return (
    <>
      <Boundary />
      <section id="new-projects" aria-labelledby="new-projects-heading" className="nh-section">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id="new-projects-heading" className="t-h2">
              New projects in Pune
            </h2>
            <p className="mt-4 text-lg text-slate">
              Prices on carpet area and the MahaRERA record, checked by our team. Swipe to see more.
            </p>
          </div>
        </div>
        <div className="mt-6">
          <ProjectsTrack
            label="new projects"
            aside={
              <Link href="/projects" className="font-semibold text-navy underline-offset-4 hover:underline">
                All projects
              </Link>
            }
          >
            <ul className="flex items-stretch gap-5">
              {projects.map((p) => (
                <li key={p.slug} className="w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%]">
                  <ProjectCard p={p} headingLevel={3} />
                </li>
              ))}
            </ul>
          </ProjectsTrack>
        </div>
      </Container>
      <JsonLd data={itemList} />
      </section>
    </>
  );
}
