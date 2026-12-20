import type { Metadata } from "next";
import { CATEGORIES, getPostsByCategory } from "@/lib/content/blog";
import { buildMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/shared/page-header";
import { CtaBand } from "@/components/shared/cta-band";
import { CategoryLinks } from "@/components/blog/category-links";
import { PostGrid } from "@/components/blog/post-grid";
import { Boundary, NextLink } from "@/components/shared/links";

export const metadata: Metadata = buildMetadata({
  title: "Pune Property Guides for Home Buyers and Investors",
  description:
    "Practical guides to buying property in Pune: MahaRERA checks, resale documents, the full cost of buying, home loans, area comparisons and rental yields.",
  path: "/blog",
});

/** All guides in their four categories; the section heading names the category (redesign guide section 08). */
export default function BlogIndexPage() {
  return (
    <>
      <PageHeader
        warm
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/blog" },
        ]}
        title="Pune property guides"
        lead="Plain answers to the questions buyers ask us most, checked against official sources and dated so you know how current they are."
      >
        <CategoryLinks current="all" />
      </PageHeader>

      {CATEGORIES.filter((c) => getPostsByCategory(c.id).length > 0).map((c, i) => {
        const list = getPostsByCategory(c.id);
        return (
          <div key={c.id}>
            {i > 0 && <Boundary />}
            <section aria-labelledby={`cat-${c.id}`} className="nh-section">
              <div className="nh-wrap">
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
                  <h2 id={`cat-${c.id}`} className="t-h2">
                    {c.name}
                  </h2>
                  <NextLink href={`/blog/category/${c.id}`}>
                    All {list.length} {c.name.toLowerCase()} {list.length === 1 ? "guide" : "guides"}
                  </NextLink>
                </div>
                <p className="mt-2 mb-6 max-w-[46rem] text-slate">{c.intro}</p>
                <PostGrid posts={list} />
              </div>
            </section>
          </div>
        );
      })}
      <CtaBand
        pagePath="/blog"
        heading="Have a question the guides don't answer?"
        text="Ask us on WhatsApp or call. Consultations are always free, and we'll tell you plainly what applies to your purchase."
      />
    </>
  );
}
