"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * A swipeable row: scroll-snap on phones, arrow buttons on larger screens. No auto-rotation. The
 * row nudges once when it first comes into view, to show there is more to swipe (skipped for
 * reduced motion). The cards are server-rendered children, so search engines read every card.
 */
export function ProjectsTrack({ children, label, aside }: { children: React.ReactNode; label: string; aside?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    let nudged = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting || nudged || el.scrollWidth <= el.clientWidth) return;
        nudged = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-28px)" }, { transform: "translateX(0)" }], {
          duration: 900,
          easing: "cubic-bezier(.4,0,.2,1)",
          delay: 300,
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      io.disconnect();
    };
  }, []);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const btn =
    "hidden h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-sm transition-opacity hover:border-navy disabled:opacity-30 sm:flex";
  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-end gap-2">
        {aside && <div className="mr-auto">{aside}</div>}
        <button type="button" onClick={() => go(-1)} disabled={edges.start} aria-label={`Previous ${label}`} className={btn}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <button type="button" onClick={() => go(1)} disabled={edges.end} aria-label={`Next ${label}`} className={btn}>
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
      <div
        ref={ref}
        className="-mx-[var(--nh-gutter)] snap-x snap-mandatory scroll-px-[var(--nh-gutter)] overflow-x-auto px-[var(--nh-gutter)] pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        {children}
      </div>
    </div>
  );
}
