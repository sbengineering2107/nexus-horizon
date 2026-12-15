"use client";

import Link from "next/link";
import { useState } from "react";
import { allInCost, type ProjectStatus } from "@/lib/projects/calc";
import type { CivicBody } from "@/lib/content/areas";
import type { PriceRow } from "@/lib/projects/types";
import type { Buyer } from "@/lib/calculators/stamp-duty";
import { costSegments } from "@/lib/projects/visuals";
import { budgetFit, estimateEmi, EMI_ASSUMPTION } from "@/lib/projects/signals";
import { formatInr, formatInrShort } from "@/lib/format";

/** One colour per part of the cost, matching the swatches in the list. */
const SEGMENT = {
  agreement: "bg-navy",
  gst: "bg-navy-soft",
  stampDuty: "bg-gold",
  registration: "bg-gold-deep",
  deposit: "bg-mist-strong",
} as const;

const SHORT = { agreement: "price", gst: "GST", stampDuty: "stamp duty", registration: "registration", deposit: "deposit" } as const;

type Props = {
  rows: PriceRow[];
  parking: number;
  otherCharges: number;
  maintenanceDeposit: number;
  status: ProjectStatus;
  civicBody: CivicBody;
};

const selectClass =
  "mt-1.5 w-full rounded-md border border-mist-strong bg-white px-3 py-2 text-[0.95rem] text-basalt focus:border-navy focus:outline-none";

/** Everything a buyer pays to get the keys, itemised, for the flat type they pick. */
export function TrueCost({ rows, parking, otherCharges, maintenanceDeposit, status, civicBody }: Props) {
  const available = rows.filter((r) => !r.soldOut);
  const choices = available.length ? available : rows;
  const [i, setI] = useState(0);
  const [buyer, setBuyer] = useState<Buyer>("man-or-joint");
  const [budgetLakh, setBudgetLakh] = useState("");
  const row = choices[i]!;
  const cost = allInCost({ price: row.price, carpetSqft: row.carpetSqft, parking, otherCharges, maintenanceDeposit, status, civicBody, buyer });

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tc-row" className="text-sm font-semibold text-basalt">
            Flat type
          </label>
          <select id="tc-row" value={i} onChange={(e) => setI(Number(e.target.value))} className={selectClass}>
            {choices.map((r, n) => (
              <option key={r.label} value={n}>
                {r.label}, {r.carpetSqft} sq ft
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tc-buyer" className="text-sm font-semibold text-basalt">
            Buying as
          </label>
          <select id="tc-buyer" value={buyer} onChange={(e) => setBuyer(e.target.value as Buyer)} className={selectClass}>
            <option value="man-or-joint">A man, or jointly</option>
            <option value="woman-sole">A woman, in her sole name</option>
          </select>
        </div>
      </div>
      <div className="mt-6" aria-hidden="true">
        <div className="flex h-4 overflow-hidden rounded-full bg-mist">
          {costSegments(cost.items).map((it) => (
            <span key={it.key} className={`${SEGMENT[it.key]} h-full transition-[width] duration-300 motion-reduce:transition-none`} style={{ width: `${it.pct}%` }} />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate">
          {costSegments(cost.items).map((it) => (
            <span key={it.key}>{Math.round(it.pct * 10) / 10}% {SHORT[it.key]}</span>
          ))}
        </div>
      </div>
      <table className="mt-4 w-full text-[0.95rem]">
        <tbody>
          {cost.items.map((it) => (
            <tr key={it.key} className="border-b border-line">
              <th scope="row" className="py-2.5 pr-4 text-left font-normal text-basalt">
                <span aria-hidden="true" className={`mr-2 inline-block h-2.5 w-2.5 rounded-sm align-middle ${SEGMENT[it.key]}`} />
                {it.label}
                {it.note && <span className="block text-sm text-slate">{it.note}</span>}
              </th>
              <td className="py-2.5 text-right tabular-nums text-basalt">{formatInr(it.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="pt-3 text-left text-lg font-semibold text-navy-deep">
              Total
            </th>
            <td className="pt-3 text-right text-lg font-semibold tabular-nums text-navy-deep">{formatInr(cost.total)}</td>
          </tr>
        </tfoot>
      </table>
      <BudgetCheck total={cost.total} agreement={cost.items.find((x) => x.key === "agreement")!.amount} budgetLakh={budgetLakh} onChange={setBudgetLakh} />
      <p className="mt-4 text-sm text-slate">
        Stamp duty and registration use our{" "}
        <Link href="/calculators/stamp-duty-calculator" className="font-semibold text-navy underline-offset-4 hover:underline">
          stamp duty calculator
        </Link>
        &apos;s rates, on the agreement value. If the ready reckoner value is higher, duty is charged on that instead.
        {status !== "ready" && " GST no longer applies once a project has its completion certificate."} Monthly maintenance and the
        home loan are not included.
      </p>
    </div>
  );
}

/** "Does it fit me?": the buyer's budget against the total, plus a rough EMI. Typed figures stay in the browser. */
function BudgetCheck({ total, agreement, budgetLakh, onChange }: { total: number; agreement: number; budgetLakh: string; onChange: (v: string) => void }) {
  const budget = Number(budgetLakh) * 1e5;
  const fit = budget > 0 ? budgetFit(total, budget) : null;
  return (
    <div className="mt-6 rounded-xl border border-line bg-white p-5">
      <label htmlFor="tc-budget" className="font-semibold text-basalt">
        Does it fit your budget?
      </label>
      <div className="mt-2 flex max-w-xs items-center gap-2">
        <span className="text-slate">₹</span>
        <input
          id="tc-budget"
          inputMode="decimal"
          autoComplete="off"
          placeholder="e.g. 90"
          value={budgetLakh}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
          className="w-full rounded-md border border-mist-strong bg-white px-3 py-2 tabular-nums text-basalt focus:border-navy focus:outline-none"
          aria-describedby="tc-budget-note"
        />
        <span className="text-slate">lakh</span>
      </div>
      <p className="mt-3 min-h-6" aria-live="polite">
        {fit &&
          (fit.fits ? (
            <span className="font-semibold text-emerald-800">Within your budget, with {formatInrShort(fit.diff)} to spare.</span>
          ) : (
            <span className="font-semibold text-gold-deep">{formatInrShort(fit.diff)} over your budget.</span>
          ))}
      </p>
      <p className="text-basalt">
        Rough EMI: <span className="font-semibold tabular-nums">{formatInr(estimateEmi(agreement))} a month</span>
      </p>
      <p id="tc-budget-note" className="mt-1 text-sm text-slate">
        Assumes a {EMI_ASSUMPTION.loanPct}% loan at {EMI_ASSUMPTION.ratePct}% for {EMI_ASSUMPTION.years} years.{" "}
        <Link href="/calculators/emi-calculator" className="font-semibold text-navy underline-offset-4 hover:underline">
          Try your own figures
        </Link>
        . Your budget is not saved or sent anywhere.
      </p>
    </div>
  );
}
