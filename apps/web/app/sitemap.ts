import type { MetadataRoute } from "next";
import { getServices } from "@/lib/content/services";
import { getTools } from "@/lib/content/tools";
import { getAreas } from "@/lib/content/areas";
import { CATEGORIES, getPosts, getPostsByCategory } from "@/lib/content/blog";
import { absoluteUrl } from "@/lib/seo/metadata";
import { PAGE_UPDATED } from "@/lib/seo/page-dates";
import { getDevelopers, getVisibleProjects, unlistedMode } from "@/lib/projects/data";
import { awaitingRegistration } from "@/lib/projects/format";

/** Rebuilt hourly so newly published projects are listed without a redeploy. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Pre-launch projects without a MahaRERA number stay out of search until they are registered.
  const listed = unlistedMode() ? [] : (await getVisibleProjects()).filter((p) => !awaitingRegistration(p));
  const listedDevelopers = unlistedMode() ? [] : await getDevelopers();
  const services = getServices();
  const latest = services.map((s) => s.updated).sort().at(-1);
  const home = [latest, PAGE_UPDATED["/"]].filter(Boolean).sort().at(-1);
  return [
    { url: absoluteUrl("/"), lastModified: home, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/services"), lastModified: latest, changeFrequency: "monthly", priority: 0.8 },
    ...services.map((s) => ({
      url: absoluteUrl(`/services/${s.slug}`),
      lastModified: s.updated,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: absoluteUrl("/calculators"), lastModified: PAGE_UPDATED["/calculators"], changeFrequency: "monthly", priority: 0.7 },
    ...getTools().map((t) => ({
      url: absoluteUrl(`/calculators/${t.slug}`),
      lastModified: t.updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: absoluteUrl("/pune"), lastModified: PAGE_UPDATED["/pune"], changeFrequency: "monthly", priority: 0.8 },
    ...getAreas().map((a) => ({
      url: absoluteUrl(`/pune/${a.slug}`),
      lastModified: a.updated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...["/about", "/how-we-work", "/faq", "/contact", "/privacy-policy", "/terms"].map((path) => ({
      url: absoluteUrl(path),
      lastModified: PAGE_UPDATED[path] ?? latest,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    // Listings appear only once real projects are published (samples never reach production).
    ...(listed.length > 0
      ? [
          {
            url: absoluteUrl("/projects"),
            lastModified: listed.map((p) => p.updated).sort().at(-1),
            changeFrequency: "weekly" as const,
            priority: 0.9,
          },
          ...listed.map((p) => ({
            url: absoluteUrl(`/projects/${p.slug}`),
            lastModified: p.updated,
            changeFrequency: "weekly" as const,
            priority: 0.8,
          })),
          ...listedDevelopers.map((d) => ({
            url: absoluteUrl(`/developers/${d.slug}`),
            lastModified: d.updated,
            changeFrequency: "monthly" as const,
            priority: 0.6,
          })),
        ]
      : []),
    { url: absoluteUrl("/blog"), lastModified: getPosts()[0]?.updated ?? latest, changeFrequency: "weekly", priority: 0.8 },
    ...CATEGORIES.filter((c) => getPostsByCategory(c.id).length > 0).map((c) => ({
      url: absoluteUrl(`/blog/category/${c.id}`),
      lastModified: getPostsByCategory(c.id)[0]!.updated,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...getPosts().map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
