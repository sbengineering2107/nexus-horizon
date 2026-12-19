"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePageWhatsApp } from "./page-messages";
import { CALL_LABEL } from "@/lib/nav";

/** Pages that never show the bar: contact, policies, thank-you, and project pages with their own action bar. */
const EXCLUDED = [/^\/contact\b/, /^\/privacy-policy\b/, /^\/terms\b/, /^\/thank-you\b/, /^\/projects\b/, /^\/developers\b/];

const visible = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";

/**
 * Below 768 px: free callback and WhatsApp in a bar at the bottom of informational pages
 * (redesign guide section 16). It steps aside while the menu is open, while the visitor is typing,
 * while an inline enquiry form, a visible primary callback button or the footer is on screen, and
 * on error pages. When present it reserves its measured height so focused content stays visible.
 * If zoom, landscape or long labels would make it intrusive (taller than 20% of the screen),
 * it is not shown and the in-page actions are used instead.
 */
export function MobileContactBar({ formsEnabled }: { formsEnabled: boolean }) {
  const pathname = usePathname() ?? "/";
  const { chat, consult } = usePageWhatsApp();
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(true);
  const excluded = EXCLUDED.some((r) => r.test(pathname));

  useEffect(() => {
    const root = document.documentElement;
    if (excluded) {
      root.style.setProperty("--nh-bar", "0px");
      return;
    }
    const onScreen = new Set<Element>();
    let editing = false;
    let frame = 0;

    const evaluate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const phone = window.matchMedia("(max-width: 767.98px)").matches;
        const errorPage = Boolean(document.querySelector("[data-error-page]"));
        const checklist = Boolean(document.querySelector("[data-checklist-bar]"));
        const menuOpen = root.hasAttribute("data-menu-open");
        const blocking = [...onScreen].some(visible);
        const bar = ref.current;
        const tooTall = bar ? bar.offsetHeight > window.innerHeight * 0.2 : false;
        const hide = !phone || errorPage || checklist || menuOpen || editing || blocking || tooTall;
        setHidden(hide);
        const reserve = phone && !errorPage && !checklist && !tooTall && bar ? bar.offsetHeight : 0;
        root.style.setProperty("--nh-bar", `${reserve}px`);
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) onScreen.add(e.target);
          else onScreen.delete(e.target);
        }
        evaluate();
      },
      { threshold: 0 },
    );
    const watch = () => {
      io.disconnect();
      onScreen.clear();
      document
        .querySelectorAll("main form[data-testid^='lead-form'], main [data-primary-cta], footer[data-site-footer]")
        .forEach((el) => io.observe(el));
    };
    watch();

    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select") || t.isContentEditable);
    const onFocusIn = (e: FocusEvent) => {
      editing = isField(e.target);
      evaluate();
    };
    const onFocusOut = () => {
      editing = false;
      evaluate();
    };
    const mo = new MutationObserver(evaluate);
    mo.observe(root, { attributes: true, attributeFilter: ["data-menu-open"] });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener("resize", evaluate);
    window.visualViewport?.addEventListener("resize", evaluate);
    evaluate();
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("resize", evaluate);
      window.visualViewport?.removeEventListener("resize", evaluate);
      root.style.setProperty("--nh-bar", "0px");
    };
  }, [excluded, pathname]);

  if (excluded) return null;
  const btn = "nh-btn min-w-0 flex-1 !px-3";
  return (
    <div
      ref={ref}
      data-testid="mobile-contact-bar"
      aria-label="Contact an advisor"
      role="region"
      inert={hidden}
      className={`nh-mobile-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-3 pt-3 transition-transform duration-150 md:hidden ${
        hidden ? "pointer-events-none translate-y-full" : "translate-y-0"
      }`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex flex-wrap gap-2">
        {formsEnabled ? (
          <Link href="/contact" className={`${btn} nh-btn-primary`}>
            {CALL_LABEL}
          </Link>
        ) : (
          <a href={consult} target="_blank" rel="noopener" className={`${btn} nh-btn-primary`}>
            {CALL_LABEL}
          </a>
        )}
        <a href={chat} target="_blank" rel="noopener" className={`${btn} nh-btn-tint`}>
          WhatsApp
        </a>
      </div>
    </div>
  );
}
