"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePageWhatsApp } from "@/components/contact/page-messages";

type Ctx = { summary: string; setSummary: (s: string) => void; formEnabled: boolean };
const SummaryContext = createContext<Ctx | null>(null);

/** Lets a calculator share its current result text with the enquiry form below it. */
export function CalcSummaryProvider({ children, formEnabled = false }: { children: React.ReactNode; formEnabled?: boolean }) {
  const [summary, setSummary] = useState("");
  return <SummaryContext.Provider value={{ summary, setSummary, formEnabled }}>{children}</SummaryContext.Provider>;
}

/** Called by calculators with the same text they send to WhatsApp. No-op without a provider. */
export function usePublishSummary(text: string) {
  const ctx = useContext(SummaryContext);
  const set = ctx?.setSummary;
  useEffect(() => {
    set?.(text);
  }, [set, text]);
}

export function useCalcSummary(): string {
  return useContext(SummaryContext)?.summary ?? "";
}

/**
 * "Talk to an expert" under a calculator result: jumps to the enquiry form below when lead
 * forms are on (focusing its first field). With forms off it opens WhatsApp with the page's
 * general message only: financial figures are never put into a WhatsApp link.
 */
export function ExpertLink() {
  const formEnabled = useContext(SummaryContext)?.formEnabled ?? false;
  const { consult } = usePageWhatsApp();
  const cls = "nh-btn nh-btn-primary mt-6 w-full sm:w-auto";
  if (!formEnabled) {
    return (
      <a href={consult} target="_blank" rel="noopener" className={cls}>
        Talk to an expert
      </a>
    );
  }
  return (
    <a
      href="#calc-lead"
      data-primary-cta
      className={cls}
      onClick={(e) => {
        const section = document.getElementById("calc-lead-section");
        if (!section) return;
        e.preventDefault();
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        section.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
        section.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true });
        history.replaceState(null, "", "#calc-lead");
      }}
    >
      Talk to an expert
    </a>
  );
}
