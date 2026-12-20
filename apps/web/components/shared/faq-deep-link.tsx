"use client";

import { useEffect } from "react";

/**
 * Opening a link to a question or answer (#some-id inside a closed details element) opens that
 * answer before the browser scrolls to it, so the target is never hidden.
 */
export function FaqDeepLink() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      const details = el?.closest("details") ?? (el instanceof HTMLDetailsElement ? el : null);
      if (details && !details.open) {
        details.open = true;
        el?.scrollIntoView({ block: "start" });
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
