import Link from "next/link";
import type { Post } from "@/lib/content/blog";

export const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "Updated" when a distinct reviewed date exists, otherwise "Published" (redesign guide section 08). */
export function postDate(post: Post): { label: "Updated" | "Published"; iso: string } {
  return post.updated !== post.published ? { label: "Updated", iso: post.updated } : { label: "Published", iso: post.published };
}

/**
 * One guide in a list: one title link, the reviewed short summary, then date and read time.
 * Titles wrap fully; the summary is never cut, so qualifiers and dates survive.
 */
export function PostCard({ post, headingLevel = 3 }: { post: Post; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const d = postDate(post);
  return (
    <article className="nh-card flex h-full max-w-[42.5rem] flex-col">
      <H className="t-h3">
        <Link href={`/blog/${post.slug}`} className="nh-card-link hover:underline hover:decoration-1 hover:underline-offset-[3px]">
          {post.title}
        </Link>
      </H>
      <p className="mt-3 text-slate">{post.description}</p>
      <p className="t-meta mt-auto pt-4 text-slate">
        {d.label} <time dateTime={d.iso}>{dateFmt.format(new Date(d.iso))}</time>
        <span aria-hidden="true"> · </span>
        {post.metadata.readingTime} min read
      </p>
    </article>
  );
}
