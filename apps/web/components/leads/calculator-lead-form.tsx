"use client";

import { useCalcSummary } from "@/components/tools/calc-summary";
import type { AreaOption } from "@/lib/leads/areas";
import { LeadForm } from "./lead-form";

/** Enquiry form under a calculator; the same questions as the contact page, with the current result sent along. */
export function CalculatorLeadForm({ sourcePage, services, areas }: { sourcePage: string; services: { value: string; label: string }[]; areas: AreaOption[] }) {
  const summary = useCalcSummary();
  return (
    <LeadForm
      formType="calculator"
      sourcePage={sourcePage}
      services={services}
      areas={areas}
      message={summary}
      submitLabel="Ask an advisor to check this"
      sendsNote="Your current result is sent with this request, so you won't have to explain it again."
    />
  );
}
