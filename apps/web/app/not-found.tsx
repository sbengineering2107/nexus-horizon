import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: null };

/** Missing page, article or locality: recovery links to home, guides, areas and services. */
export default function NotFound() {
  return (
    <div data-error-page className="nh-wrap nh-section">
      <h1 className="t-h1">Page not found</h1>
      <p className="t-lead mt-4 max-w-[40rem]">This page doesn’t exist or has moved. Try one of these instead.</p>
      <ul className="mt-8 grid max-w-[40rem] gap-3 sm:grid-cols-2">
        {[
          { href: "/", label: "Home page" },
          { href: "/blog", label: "Buyer guides" },
          { href: "/pune", label: "Pune area guides" },
          { href: "/services", label: "Our services" },
        ].map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="nh-btn nh-btn-secondary w-full">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
