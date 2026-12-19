"use client";

import { useState } from "react";
import { compareLoanTransfer } from "@/lib/calculators/loan-transfer";
import { formatInr, formatInrShort } from "@/lib/format";
import { NumberField } from "./number-field";
import { CalculatorShell, ResultPanel, ResultRow, ResultValue } from "./result-panel";

export function LoanTransferCalculator() {
  const [outstanding, setOutstanding] = useState(4_000_000);
  const [current, setCurrent] = useState(9.5);
  const [next, setNext] = useState(8.5);
  const [years, setYears] = useState(15);
  const [charges, setCharges] = useState(25_000);
  const r = compareLoanTransfer({ outstanding, currentRatePct: current, newRatePct: next, yearsLeft: years, transferCharges: charges });

  const message = r
    ? `Hi Nexus Horizon, I'm considering moving my ${formatInr(outstanding)} home loan from ${current}% to ${next}%: estimated net saving ${formatInr(r.netSaving)}. Can you help?`
    : "Hi Nexus Horizon, I'd like advice on a home loan balance transfer.";

  return (
    <CalculatorShell
      long
      inputs={
        <>
          <NumberField label="Outstanding loan (₹)" value={outstanding} onChange={setOutstanding} min={500_000} max={30_000_000} step={100_000} display={formatInrShort(outstanding)} />
          <NumberField label="Current rate (%)" value={current} onChange={setCurrent} min={5} max={15} step={0.05} display={`${current}%`} />
          <NumberField label="New rate offered (%)" value={next} onChange={setNext} min={5} max={15} step={0.05} display={`${next}%`} />
          <NumberField label="Years remaining" value={years} onChange={setYears} min={1} max={30} step={1} display={`${years} ${years === 1 ? "year" : "years"}`} />
          <NumberField label="Transfer charges (₹)" value={charges} onChange={setCharges} min={0} max={200_000} step={1_000} display={formatInr(charges)} />
        </>
      }
      results={
        <ResultPanel message={message} announce={r ? `Net saving after charges ${formatInr(r.netSaving)}. ${r.worthIt ? "Likely worth transferring" : "Probably not worth transferring"}` : "No result yet"}>
          {r ? (
            <>
              <ResultValue label="Net saving after charges" value={formatInr(r.netSaving)} testId="transfer-net" tone={r.worthIt ? "ink" : "muted"} />
              <p
                data-testid="transfer-verdict"
                className={`mt-3 inline-block rounded-md border px-3 py-1.5 text-sm font-semibold ${r.worthIt ? "border-teal bg-tint text-teal" : "border-field bg-white text-navy"}`}
              >
                {r.worthIt ? "Likely worth transferring" : "Probably not worth transferring"}
              </p>
              <dl className="mt-5 space-y-3 border-t border-line pt-5 text-[0.9375rem]">
                <ResultRow label="Current EMI" value={formatInr(r.currentEmi)} />
                <ResultRow label="New EMI" value={formatInr(r.newEmi)} />
                <ResultRow label="Interest saved" value={formatInr(r.interestSaved)} />
                <ResultRow label="Less transfer charges" value={`− ${formatInr(charges)}`} />
              </dl>
            </>
          ) : (
            <p className="text-slate">Enter the outstanding amount, both rates and the years remaining.</p>
          )}
        </ResultPanel>
      }
    />
  );
}
