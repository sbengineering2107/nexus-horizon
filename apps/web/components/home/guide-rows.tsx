import type { Post } from "@/lib/content/blog";
import { CATEGORIES } from "@/lib/content/blog";
import { guideAction } from "@/lib/content/guide-actions";
import { RouteLink } from "@/components/shared/links";

/** Guides as rows: category, full title, and one tinted action naming the guide (pale row lines between). */
export function GuideRows({ posts }: { posts: Post[] }) {
  return (
    <ul className="border-t border-line">
      {posts.map((p) => (
        <li key={p.slug} className="grid gap-3 border-b border-line py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
          <div className="min-w-0">
            <p className="t-meta text-slate">{CATEGORIES.find((c) => c.id === p.category)?.name}</p>
            <h3 className="t-h3 mt-1">{p.title}</h3>
          </div>
          <RouteLink href={`/blog/${p.slug}`} className="justify-self-start md:min-w-[15rem]">
            {guideAction(p.slug)}
          </RouteLink>
        </li>
      ))}
    </ul>
  );
}
