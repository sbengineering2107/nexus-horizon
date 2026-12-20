import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategory, getPostsByCategory } from "@/lib/content/blog";
import { buildMetadata } from "@/lib/seo/metadata";
import { PageHeader } from "@/components/shared/page-header";
import { CategoryLinks } from "@/components/blog/category-links";
import { PostGrid } from "@/components/blog/post-grid";
import { CtaBand } from "@/components/shared/cta-band";

type Props = { params: Promise<{ category: string }> };

/**
 * true, not false: with false, refreshing pages on demand (after a project import or publish) turns
 * these pre-built pages into 404s. Unknown slugs still get notFound() below.
 */
export const dynamicParams = true;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).category);
  if (!c) return {};
  return buildMetadata({
    title: `${c.name}: Pune Property Guides`,
    description: c.description,
    path: `/blog/category/${c.id}`,
  });
}

export default async function CategoryPage({ params }: Props) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const path = `/blog/category/${c.id}`;
  const posts = getPostsByCategory(c.id);
  return (
    <>
      <PageHeader
        warm
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/blog" },
          { name: c.name, path },
        ]}
        title={c.name}
        lead={c.intro}
      >
        <p className="mt-3 max-w-[46rem]">{c.more}</p>
        <CategoryLinks current={c.id} />
      </PageHeader>
      <div className="nh-wrap nh-section">
        {posts.length > 0 ? (
          <PostGrid posts={posts} headingLevel={2} />
        ) : (
          <p className="nh-notice">
            No guides in this category yet.{" "}
            <Link href="/blog" className="nh-link font-semibold">
              See all guides
            </Link>
          </p>
        )}
        <nav aria-label="Other categories" className="mt-12 border-t border-line pt-8">
          <h2 className="t-label text-slate">Other guide categories</h2>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {CATEGORIES.filter((o) => o.id !== c.id).map((o) => (
              <li key={o.id}>
                <Link href={`/blog/category/${o.id}`} className="nh-link inline-flex min-h-8 items-center">
                  {o.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog" className="nh-link inline-flex min-h-8 items-center font-semibold">
                All guides
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <CtaBand
        pagePath={path}
        heading="Talk it through with an advisor"
        text="Consultations are always free, on WhatsApp, a call or in person."
      />
    </>
  );
}
