import type { Metadata } from "next";
import { getTool } from "@/lib/content/tools";
import { PUNE_RATES } from "@/lib/calculators/stamp-duty";
import { buildMetadata } from "@/lib/seo/metadata";
import { ScrollTable } from "@/components/shared/scroll-table";
import { ToolPage } from "@/components/tools/tool-page";
import { StampDutyCalculator } from "@/components/tools/stamp-duty-calculator";

const tool = getTool("stamp-duty-calculator")!;

export const metadata: Metadata = buildMetadata({
  title: tool.seoTitle,
  description: tool.seoDescription,
  path: `/calculators/${tool.slug}`,
});

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default function StampDutyCalculatorPage() {
  const man = PUNE_RATES.duty["man-or-joint"];
  const woman = PUNE_RATES.duty["woman-sole"];
  return (
    <ToolPage
      tool={tool}
      explainer={
        <>
          <h2>Stamp duty rates in Pune</h2>
          <p>
            For property in Pune municipal areas (PMC and PCMC), stamp duty is charged on the higher of the agreement
            value and the ready reckoner value, and registration is 1% of that value up to ₹30,000.
          </p>
          <ScrollTable label="Stamp duty components in Pune municipal areas">
            <table className="nh-table" data-cols="3">
              <caption className="sr-only">Stamp duty and registration components in Pune municipal areas (PMC and PCMC)</caption>
              <thead>
                <tr>
                  <th scope="col">Component</th>
                  <th scope="col" data-num>
                    Man or joint
                  </th>
                  <th scope="col" data-num>
                    Woman, sole owner
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="!font-normal">Base stamp duty</th>
                  <td data-num>{man.base}%</td>
                  <td data-num>{woman.base}%</td>
                </tr>
                <tr>
                  <th scope="row" className="!font-normal">Metro cess</th>
                  <td data-num>{man.metroCess}%</td>
                  <td data-num>{woman.metroCess}%</td>
                </tr>
                <tr>
                  <th scope="row" className="!font-normal">Local body tax</th>
                  <td data-num>{man.localBodyTax}%</td>
                  <td data-num>{woman.localBodyTax}%</td>
                </tr>
                <tr>
                  <th scope="row">Total stamp duty</th>
                  <td data-num className="font-semibold">{man.base + man.metroCess + man.localBodyTax}%</td>
                  <td data-num className="font-semibold">{woman.base + woman.metroCess + woman.localBodyTax}%</td>
                </tr>
                <tr>
                  <th scope="row" className="!font-normal">Registration fee</th>
                  <td colSpan={2}>1%, maximum ₹30,000</td>
                </tr>
              </tbody>
            </table>
          </ScrollTable>
          <p>
            <em>
              These are estimates for planning. Rates change by government notification, and outside municipal limits
              they differ. Confirm the final amount with the sub-registrar or{" "}
              <a href={PUNE_RATES.official} className="nh-link" rel="noopener" target="_blank">
                IGR Maharashtra
              </a>{" "}
              before registration.
            </em>
          </p>
          <p className="text-sm text-slate">
            Last verified {dateFmt.format(new Date(PUNE_RATES.lastVerified))} against{" "}
            {PUNE_RATES.sources.map((s, i) => (
              <span key={s}>
                {i > 0 && " and "}
                <a href={s} className="nh-link" rel="noopener" target="_blank">
                  {new URL(s).hostname.replace("www.", "")}
                </a>
              </span>
            ))}
            .
          </p>
        </>
      }
    >
      <StampDutyCalculator />
    </ToolPage>
  );
}
