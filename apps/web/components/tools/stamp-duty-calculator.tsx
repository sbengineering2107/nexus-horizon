"use client";

import { useState } from "react";
import { calculateStampDuty, type Buyer } from "@/lib/calculators/stamp-duty";
import { formatInr, formatInrShort } from "@/lib/format";
import { NumberField } from "./number-field";
import { CalculatorShell, ResultPanel, ResultRow, ResultValue } from "./result-panel";

const BUYERS: { value: Buyer; label: string }[] = [
  { value: "man-or-joint", label: "Man, or joint owners" },
  { value: "woman-sole", label: "Woman, sole owner" },
];

export function StampDutyCalculator() {
  const [agreement, setAgreement] = useState(8_000_000);
  const [readyReckoner, setReadyReckoner] = useState(0);
  const [buyer, setBuyer] = useState<Buyer>("man-or-joint");
  // An unreadable optional value withholds the estimate rather than guessing (the formula is unchanged).
  const result = Number.isFinite(readyReckoner) ? calculateStampDuty({ agreementValue: agreement, readyReckonerValue: readyReckoner, buyer }) : null;

  const message = result
    ? `Hi Nexus Horizon, I used your stamp duty calculator for a ${formatInr(result.dutiableValue)} property in Pune: estimated stamp duty and registration ${formatInr(result.total)}. I'd like help with the purchase.`
    : "Hi Nexus Horizon, I have a question about stamp duty in Pune.";

  return (
    <CalculatorShell
      inputs={
        <>
          <NumberField label="Agreement value (₹)" value={agreement} onChange={setAgreement} min={1_000_000} max={50_000_000} step={100_000} display={formatInrShort(agreement)} />
          <NumberField
            label="Ready reckoner value (₹, optional)"
            value={readyReckoner}
            onChange={setReadyReckoner}
            min={0}
            max={50_000_000}
            step={100_000}
            slider={false}
            optional
          />
          <fieldset>
            <legend className="font-semibold text-navy">Buyer</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {BUYERS.map((b) => (
                <label
                  key={b.value}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-field px-4 py-3 has-[:checked]:border-teal has-[:checked]:bg-tint has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus"
                >
                  <input
                    type="radio"
                    name="buyer"
                    value={b.value}
                    checked={buyer === b.value}
                    onChange={() => setBuyer(b.value)}
                    className="h-5 w-5 accent-[var(--color-navy)]"
                  />
                  {b.label}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      }
      results={
        <ResultPanel message={message} announce={result ? `Stamp duty and registration ${formatInr(result.total)}` : "No result yet"}>
          {result ? (
            <>
              <ResultValue label="Stamp duty + registration" value={formatInr(result.total)} testId="duty-total" />
              <p className="mt-2 text-sm text-slate">
                Calculated on {formatInr(result.dutiableValue)}
                {readyReckoner > agreement ? " (ready reckoner value, as it is higher)" : ""}. Estimate for Pune
                municipal areas (PMC and PCMC); outside municipal limits the rate can differ.
              </p>
              <dl className="mt-5 space-y-3 border-t border-line pt-5 text-[0.9375rem]">
                {result.breakdown.map((b) => (
                  <ResultRow key={b.label} label={`${b.label} (${b.ratePct}%)`} value={formatInr(b.amount)} />
                ))}
                <ResultRow label={`Stamp duty (${result.stampDutyRatePct}%)`} value={formatInr(result.stampDuty)} testId="duty-stamp" strong />
                <ResultRow label="Registration fee (1%, max ₹30,000)" value={formatInr(result.registrationFee)} />
              </dl>
            </>
          ) : (
            <p className="text-slate">Enter the agreement value to see the estimate.</p>
          )}
        </ResultPanel>
      }
    />
  );
}
