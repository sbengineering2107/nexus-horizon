import Link from "next/link";
import { CATEGORIES, getPostsByCategory } from "@/lib/content/blog";
import { PostCard } from "@/components/blog/post-card";

/** Newest guide from each of the first three categories, so the home page shows range. */
export function LatestGuides() {
  const picks = CATEGORIES.map((c) => getPostsByCategory(c.id)[0]).filter((p) => p !== undefined).slice(0, 3);
  if (picks.length === 0) return null;
  return (
    <section id="guides" aria-labelledby="guides-heading" className="nh-section border-t border-line bg-white">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[40rem]">
            <h2 id="guides-heading" className="t-h2">
              Guides for buying in Pune
            </h2>
            <p className="mt-3 text-slate">Straight answers on checks, costs, loans and areas, sourced and dated.</p>
          </div>
          <Link href="/blog" className="nh-link inline-flex min-h-11 items-center font-semibold">
            All buyer guides
          </Link>
        </div>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {picks.map((p) => (
            <li key={p.slug}>
              <PostCard post={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
