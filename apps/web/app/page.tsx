import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { buildMetadata } from "@/lib/seo/metadata";
import { Hero } from "@/components/home/hero";
import { SampleShortlist } from "@/components/home/sample-shortlist";
import { NewProjects } from "@/components/home/new-projects";
import { ServicesList } from "@/components/home/services-list";
import { AreaCards } from "@/components/home/area-cards";
import { Process } from "@/components/home/process";
import { ToolsTeaser } from "@/components/home/tools-teaser";
import { Testimonials } from "@/components/home/testimonials";
import { LatestGuides } from "@/components/home/latest-guides";
import { CtaBand } from "@/components/shared/cta-band";
import { Boundary } from "@/components/shared/links";

export const metadata: Metadata = {
  ...buildMetadata({
    title: `${siteConfig.name} | Real Estate Advisors in Pune`,
    description:
      "Independent real estate advisors in Pune for new projects, ready-to-move homes, resale flats and commercial space. MahaRERA checks, site visits and booking support.",
    path: "/",
    image: "/og-image.png",
  }),
  title: { absolute: `${siteConfig.name} | Real Estate Advisors in Pune` },
};

/**
 * Order (redesign guide v2, section 05): hero and trust row → sample shortlist → four services →
 * published projects (only when listed) → areas → advisor and four steps → tools → approved
 * stories (hidden while none) → three guides → final callback and phone. One major boundary at
 * each change of subject (04B); conditional modules bring their own.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Boundary />
      <SampleShortlist />
      <Boundary />
      <ServicesList />
      <NewProjects />
      <Boundary />
      <AreaCards />
      <Boundary />
      <Process />
      <Boundary />
      <ToolsTeaser />
      <Testimonials />
      <Boundary />
      <LatestGuides />
      <CtaBand
        pagePath="/"
        heading="Start with a 20-minute call"
        text="Tell us what you're looking for. We'll tell you honestly whether we can help, and what to look at first."
      />
    </>
  );
}
