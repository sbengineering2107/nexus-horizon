"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrent, type NavItem } from "@/lib/nav";

/**
 * Header navigation and compact menu (redesign guide section 04).
 * - Full navigation from 1200 px; below that a labelled Menu disclosure.
 * - If text zoom or long labels make the full navigation overflow, the header collapses to the
 *   menu earlier instead of wrapping onto a second row.
 * - Escape closes the menu and returns focus to the Menu button; choosing a link closes it.
 */
export function HeaderNav({ items, menuItems, call }: { items: NavItem[]; menuItems: NavItem[]; call: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Collapse early when the full navigation would not fit on one row.
  useEffect(() => {
    const row = rowRef.current;
    const nav = navRef.current;
    if (!row || !nav) return;
    const measure = () => {
      if (!window.matchMedia("(min-width: 75rem)").matches) {
        setCompact(false);
        return;
      }
      // Measure the navigation's natural width against the room it has in the row.
      const header = row.closest("header");
      header?.setAttribute("data-measuring", "true");
      const overflow = row.scrollWidth > row.clientWidth + 1 || nav.scrollWidth > nav.clientWidth + 1;
      header?.removeAttribute("data-measuring");
      setCompact(overflow);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const all = [...items, ...menuItems];
  return (
    <div ref={rowRef} data-compact={compact || undefined} className="group/nav flex min-w-0 flex-1 items-center justify-end gap-6">
      <nav
        ref={navRef}
        aria-label="Main"
        className="hidden min-w-0 items-center gap-1 nav:flex group-data-[compact]/nav:!hidden [header[data-measuring]_&]:!flex"
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isCurrent(pathname, item.href, all) ? "page" : undefined}
            className="rounded-md px-2.5 py-2 text-[0.9375rem] font-semibold whitespace-nowrap text-navy transition-colors duration-150 hover:bg-paper aria-[current=page]:underline aria-[current=page]:decoration-gold aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="flex shrink-0 items-center gap-3">
        {call}
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold text-navy hover:bg-paper nav:hidden group-data-[compact]/nav:!flex"
        >
          {open ? "Close" : "Menu"}
          <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
        </button>
      </div>
      <nav
        id="site-menu"
        aria-label="Menu"
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--nh-header))] overflow-y-auto border-b border-line bg-white"
      >
        <ul className="nh-wrap py-2">
          {menuItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isCurrent(pathname, item.href, all) ? "page" : undefined}
                className="flex min-h-12 items-center border-b border-line text-lg text-navy last:border-0 aria-[current=page]:font-semibold"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
