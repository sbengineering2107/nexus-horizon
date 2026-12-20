"use client";

import { useState } from "react";
import { calculateEmi } from "@/lib/calculators/emi";
import { formatInr, formatInrShort } from "@/lib/format";
import { NumberField } from "./number-field";
import { CalculatorShell, ResultPanel, ResultRow, ResultValue } from "./result-panel";

export function EmiCalculator() {
  const [principal, setPrincipal] = useState(5_000_000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const result = calculateEmi({ principal, annualRatePct: rate, years });
  const interestShare = result ? Math.round((result.totalInterest / result.totalPayable) * 100) : 0;

  const message = result
    ? `Hi Nexus Horizon, I used your EMI calculator: loan ${formatInr(principal)} at ${rate}% for ${years} years, EMI ${formatInr(result.emi)}. I'd like advice on what I can afford.`
    : "Hi Nexus Horizon, I'd like advice on my home loan budget.";

  return (
    <CalculatorShell
      inputs={
        <>
          <NumberField label="Loan amount (₹)" value={principal} onChange={setPrincipal} min={500_000} max={50_000_000} step={100_000} display={formatInrShort(principal)} />
          <NumberField label="Interest rate (% per year)" value={rate} onChange={setRate} min={5} max={15} step={0.05} display={`${rate}%`} />
          <NumberField label="Tenure (years)" value={years} onChange={setYears} min={1} max={30} step={1} display={`${years} ${years === 1 ? "year" : "years"}`} />
        </>
      }
      results={
        <ResultPanel message={message} announce={result ? `Monthly EMI ${formatInr(result.emi)}` : "No result yet"}>
          {result ? (
            <>
              <ResultValue label="Monthly EMI" value={formatInr(result.emi)} testId="emi-value" />
              <div className="mt-5">
                <div aria-hidden="true" className="flex h-2.5 overflow-hidden rounded-full bg-line">
                  <div className="bg-navy" style={{ width: `${100 - interestShare}%` }} />
                  <div className="bg-gold" style={{ width: `${interestShare}%` }} />
                </div>
                <p className="mt-2 flex justify-between text-sm text-slate">
                  <span>Principal {100 - interestShare}%</span>
                  <span>Interest {interestShare}%</span>
                </p>
              </div>
              <dl className="mt-5 space-y-3 border-t border-line pt-5 text-[0.9375rem]">
                <ResultRow label="Principal" value={formatInr(principal)} />
                <ResultRow label="Total interest" value={formatInr(result.totalInterest)} testId="emi-interest" />
                <ResultRow label="Total payable" value={formatInr(result.totalPayable)} strong />
              </dl>
            </>
          ) : (
            <p className="text-slate">Enter a loan amount, rate and tenure above zero to see your EMI.</p>
          )}
        </ResultPanel>
      }
    />
  );
}
