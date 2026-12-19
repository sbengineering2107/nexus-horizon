import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, getPostsByCategory } from "@/lib/content/blog";
import { buildMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/shared/page-header";
import { CtaBand } from "@/components/shared/cta-band";
import { CategoryLinks } from "@/components/blog/category-links";
import { PostGrid } from "@/components/blog/post-grid";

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

      <div className="nh-wrap nh-section space-y-14">
        {CATEGORIES.map((c) => {
          const list = getPostsByCategory(c.id);
          if (list.length === 0) return null;
          return (
            <section key={c.id} aria-labelledby={`cat-${c.id}`}>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div className="max-w-[46rem]">
                  <h2 id={`cat-${c.id}`} className="t-h2">
                    {c.name}
                  </h2>
                  <p className="mt-2 text-slate">{c.intro}</p>
                </div>
                <Link href={`/blog/category/${c.id}`} className="nh-link inline-flex min-h-11 items-center text-sm font-semibold">
                  {c.name}: {list.length} {list.length === 1 ? "guide" : "guides"}
                </Link>
              </div>
              <PostGrid posts={list} />
            </section>
          );
        })}
      </div>
      <CtaBand
        pagePath="/blog"
        heading="Have a question the guides don't answer?"
        text="Ask us on WhatsApp or call. Consultations are always free, and we'll tell you plainly what applies to your purchase."
      />
    </>
  );
}
