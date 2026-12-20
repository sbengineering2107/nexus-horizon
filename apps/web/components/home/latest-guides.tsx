import { CATEGORIES, getPostsByCategory } from "@/lib/content/blog";
import { NextLink } from "@/components/shared/links";
import { GuideRows } from "./guide-rows";

/** Newest guide from each of the first three categories, so the home page shows range. */
export function LatestGuides() {
  const picks = CATEGORIES.map((c) => getPostsByCategory(c.id)[0]).filter((p) => p !== undefined).slice(0, 3);
  if (picks.length === 0) return null;
  return (
    <section id="guides" aria-labelledby="guides-heading" className="nh-section">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h2 id="guides-heading" className="t-h2">
            Guides for Pune buyers
          </h2>
          <NextLink href="/blog">Browse all guides</NextLink>
        </div>
        <p className="mt-2 max-w-[40rem] text-slate">Straight answers on checks, costs, loans and areas, sourced and dated.</p>
        <div className="mt-6">
          <GuideRows posts={picks} />
        </div>
      </div>
    </section>
  );
}
