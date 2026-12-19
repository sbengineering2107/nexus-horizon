import type { Post } from "@/lib/content/blog";
import { PostCard } from "./post-card";

/**
 * Guides under a heading: three per row from 1024 px, two from 768 px, one below. A two-guide
 * group shares the row equally; cards never stretch past 680 px and the last row stays left-aligned.
 */
export function PostGrid({ posts, headingLevel = 3 }: { posts: Post[]; headingLevel?: 2 | 3 }) {
  const desktop = posts.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
  return (
    <ul className={`grid gap-4 md:grid-cols-2 ${desktop}`}>
      {posts.map((p) => (
        <li key={p.slug} className="min-w-0">
          <PostCard post={p} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
