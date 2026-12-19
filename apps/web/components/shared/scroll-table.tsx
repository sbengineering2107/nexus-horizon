"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Container for a data table (redesign guide section 12). The table keeps every row and column;
 * when it is wider than the reading column it scrolls inside its own box. Only then does the box
 * become a named, focusable region with a visible hint, so keyboard users can scroll it; when it
 * fits, the hint and the extra tab stop go away. Re-checked on resize and after fonts load.
 */
export function ScrollTable({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const hintId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflows(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    const table = el.querySelector("table");
    if (table) ro.observe(table);
    document.fonts?.ready.then(check).catch(() => undefined);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="nh-table-block min-w-0">
      <p id={hintId} className="nh-table-hint" data-show={overflows}>
        Scroll across for all columns <span aria-hidden="true">→</span>
      </p>
      <div
        ref={ref}
        className="nh-table-wrap"
        data-overflow={overflows || undefined}
        {...(overflows ? { tabIndex: 0, role: "region", "aria-label": label, "aria-describedby": hintId } : {})}
      >
        {children}
      </div>
    </div>
  );
}
