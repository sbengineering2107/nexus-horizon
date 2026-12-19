import Link from "next/link";
import type { Post } from "@/lib/content/blog";

/** Compact list of guides for asides on service, area and calculator pages. */
export function RelatedGuides({ posts, className = "" }: { posts: Post[]; className?: string }) {
  if (posts.length === 0) return null;
  return (
    <nav aria-label="Related guides" className={className}>
      <h2 className="t-label text-slate">Related guides</h2>
      <ul className="mt-3 space-y-3">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="nh-link">
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/blog" className="nh-link mt-4 inline-flex min-h-8 items-center text-sm font-semibold">
        All buyer guides
      </Link>
    </nav>
  );
}
