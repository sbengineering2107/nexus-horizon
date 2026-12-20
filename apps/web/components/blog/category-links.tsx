import Link from "next/link";
import { CATEGORIES, type CategoryId } from "@/lib/content/blog";

/** Compact row of real category links that wraps on narrow screens; the current one is marked. */
export function CategoryLinks({ current }: { current: CategoryId | "all" }) {
  return (
    <nav aria-label="Guide categories" className="mt-6">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link href="/blog" aria-current={current === "all" ? "page" : undefined} className="nh-chip">
            All guides
          </Link>
        </li>
        {CATEGORIES.map((c) => (
          <li key={c.id}>
            <Link href={`/blog/category/${c.id}`} aria-current={current === c.id ? "page" : undefined} className="nh-chip">
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
