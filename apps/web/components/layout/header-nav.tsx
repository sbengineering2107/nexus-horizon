"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { currentState, type NavItem } from "@/lib/nav";
import { Icon } from "@/components/shared/icons";

/**
 * Header navigation (redesign guide section 04). One "Main" navigation with ordinary links that
 * are visible without JavaScript. Below 768 px the enhanced header adds a labelled Menu button
 * that shows and hides them in normal flow; it closes on selection, Escape (focus returns to the
 * button) or a press outside. From 768 px the button does not exist in the layout or tab order and
 * every destination is shown: two rows to 1023 px, one row from 1024 px at default text size, and
 * an extra visible row (never a menu) when larger text needs the room.
 */
export function HeaderNav({ brand, items, extra, phone }: { brand: React.ReactNode; items: NavItem[]; extra: NavItem[]; phone: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const [wrap, setWrap] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the menu exists only once scripts run
    setEnhanced(true);
    const phoneWidth = window.matchMedia("(width < 768px)");
    let frame = 0;
    const layout = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = bar.current;
        const list = nav.current;
        if (!el || !list) return;
        if (phoneWidth.matches) return setWrap(false);
        // Natural one-row width: logo + phone + every destination at its own width + gaps.
        const links = [...list.querySelectorAll<HTMLElement>("a[data-primary]")];
        const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
        const brandW = el.querySelector<HTMLElement>("[data-brand]")?.offsetWidth ?? 0;
        const phoneW = el.querySelector<HTMLElement>("[data-phone]")?.offsetWidth ?? 0;
        const measure = document.createElement("span");
        measure.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
        let linksW = 0;
        for (const a of links) {
          measure.textContent = a.textContent;
          measure.style.font = getComputedStyle(a).font;
          document.body.appendChild(measure);
          linksW += measure.offsetWidth;
          measure.remove();
        }
        const need = brandW + phoneW + 48 + linksW + gap * (links.length + 1);
        const large = parseFloat(getComputedStyle(document.documentElement).fontSize) > 18;
        setWrap(large || need > el.clientWidth);
      });
    };
    const onChange = () => {
      const wasInNav = nav.current?.contains(document.activeElement) ?? false;
      setOpen(false);
      if (phoneWidth.matches && wasInNav) button.current?.focus();
      layout();
    };
    layout();
    const ro = new ResizeObserver(layout);
    if (bar.current) ro.observe(bar.current);
    phoneWidth.addEventListener("change", onChange);
    document.fonts?.ready.then(layout).catch(() => undefined);
    return () => {
      ro.disconnect();
      phoneWidth.removeEventListener("change", onChange);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (bar.current && !bar.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const all = [...items, ...extra];
  const linkProps = (item: NavItem) => {
    const state = currentState(pathname, item.href, all);
    return { "aria-current": state, "data-current": state ? "" : undefined } as const;
  };

  return (
    <div
      ref={bar}
      data-enhanced={enhanced || undefined}
      data-open={open || undefined}
      data-wrap={wrap || undefined}
      onBlur={(e) => {
        if (open && e.relatedTarget && bar.current && !bar.current.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      className="nh-toolbar nh-wrap"
    >
      {brand}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((o) => !o)}
        className="nh-menu"
      >
        <Icon name={open ? "close" : "menu"} />
        <span>{open ? "Close" : "Menu"}</span>
      </button>
      <nav ref={nav} id="site-nav" aria-label="Main" className="nh-nav">
        {items.map((item) => (
          <Link key={item.href} href={item.href} data-primary="" onClick={() => setOpen(false)} {...linkProps(item)}>
            {item.label}
          </Link>
        ))}
        {extra.map((item) => (
          <Link key={item.href} href={item.href} className="nh-extra" onClick={() => setOpen(false)} {...linkProps(item)}>
            {item.label}
          </Link>
        ))}
      </nav>
      {phone}
    </div>
  );
}
