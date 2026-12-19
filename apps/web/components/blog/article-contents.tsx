"use client";

import { useEffect, useRef, useState } from "react";
import type { TocItem } from "@/lib/content/toc";

/**
 * "On this page" (redesign guide section 09). One navigation element: a compact disclosure below
 * 1024 px, open in the rail from 1024 px. It sticks in the rail only when the whole list fits on
 * screen. The current section is marked with a leading line and weight; the page never scrolls
 * by itself as the reader scrolls.
 */
export function ArticleContents({ items }: { items: TocItem[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [sticky, setSticky] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      if (wide.matches) el.open = true;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nh-header")) || 80;
      setSticky(wide.matches && el.offsetHeight + header + 32 <= window.innerHeight);
    };
    sync();
    wide.addEventListener("change", sync);
    window.addEventListener("resize", sync);
    return () => {
      wide.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    const headings = items.map((i) => document.getElementById(i.id)).filter((h): h is HTMLElement => h !== null);
    if (headings.length === 0) return;
    const onScroll = () => {
      const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nh-header")) || 80) + 24;
      let current: string | null = null;
      for (const h of headings) if (h.getBoundingClientRect().top <= line) current = h.id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  if (items.length === 0) return null;
  return (
    <div className={sticky ? "lg:sticky lg:top-[calc(var(--nh-header)+16px)]" : ""}>
      <details ref={ref} className="group rounded-lg border border-line bg-white lg:border-0 lg:bg-transparent">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 font-semibold text-navy lg:min-h-8 lg:px-0 [&::-webkit-details-marker]:hidden">
          <span className="lg:text-xs lg:tracking-[0.08em] lg:text-slate lg:uppercase">On this page</span>
          <span aria-hidden="true" className="text-xl text-teal group-open:hidden lg:hidden">
            +
          </span>
          <span aria-hidden="true" className="hidden text-xl text-teal group-open:inline lg:!hidden">
            −
          </span>
        </summary>
        <nav aria-label="On this page" className="px-4 pb-3 lg:px-0 lg:pt-3 lg:pb-0">
          <ol className="space-y-0.5">
            {items.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  aria-current={active === i.id ? "location" : undefined}
                  className="block border-l-2 border-transparent py-1.5 pl-3 text-[0.9375rem] text-slate hover:text-navy hover:underline aria-[current=location]:border-gold aria-[current=location]:font-semibold aria-[current=location]:text-navy"
                >
                  {i.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
    </div>
  );
}
