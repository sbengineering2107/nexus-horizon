import { SAMPLE_SHORTLIST, additionalCosts, estimatedTotal, lakh, sampleComparison } from "@/lib/home-sample";
import { Icon } from "@/components/shared/icons";
import { NextLink } from "@/components/shared/links";

/**
 * "Two homes, one budget": a fictional worked example visitors can read before sharing anything
 * (redesign guide v2, section 05). One tinted comparison surface; the breakdown is a native
 * disclosure ("Show / Hide cost breakdown"). Marked data-sample-shortlist so QA tools do not
 * count it as an article table. Every figure comes from one data object.
 */
export function SampleShortlist() {
  const { config, region, homes } = SAMPLE_SHORTLIST;
  const c = sampleComparison();
  const num = "text-end tabular-nums";
  return (
    <section id="sample-shortlist" tabIndex={-1} data-sample-shortlist aria-labelledby="sample-heading" className="nh-section focus:outline-none">
      <div className="nh-wrap grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <div className="lg:self-center">
          <p className="t-label text-teal">Sample shortlist</p>
          <h2 id="sample-heading" className="t-h2 mt-2">
            Two homes, one budget.
          </h2>
          <p className="mt-3 max-w-[32rem] text-slate">
            {c.cheaper.name} costs {lakh(c.saving)} less after repairs and purchase charges, even with a higher quote. The
            trade-off is {c.spaceGap} sq ft less carpet area.
          </p>
          <NextLink href="/how-we-work" className="mt-3">
            See how we shortlist homes
          </NextLink>
        </div>
        <div className="min-w-0 rounded-2xl border border-line bg-[#f4f7f6] p-4 sm:p-6">
          <div className="nh-table-wrap !overflow-x-auto !rounded-none !border-0 !bg-transparent">
            <table className="nh-table">
              <caption className="!px-0 !pt-0">
                {config} in {region}
                <span className="mt-1 block text-[0.9375rem] font-normal text-slate">Fictional example · No properties are being advertised</span>
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="!bg-transparent !pl-0">
                    Cost
                  </th>
                  {homes.map((h) => (
                    <th key={h.name} scope="col" data-num className="!bg-transparent">
                      {h.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="!pl-0 !font-normal">
                    Quoted price
                  </th>
                  {homes.map((h) => (
                    <td key={h.name} className={num}>
                      {lakh(h.quote)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="!pl-0 !font-normal">
                    Additional costs
                  </th>
                  {homes.map((h) => (
                    <td key={h.name} className={num}>
                      {lakh(additionalCosts(h))}
                    </td>
                  ))}
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" className="!pl-0 text-teal">
                    Estimated total
                  </th>
                  {homes.map((h) => (
                    <td key={h.name} data-testid={`sample-total-${h.name.slice(-1).toLowerCase()}`} className={`${num} border-t border-line font-semibold text-teal`}>
                      {lakh(estimatedTotal(h))}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
          <details className="mt-2">
            <summary className="nh-toggle">
              <span className="nh-label">
                <span className="nh-more">Show cost breakdown</span>
                <span className="nh-less">Hide cost breakdown</span>
              </span>
              <Icon name="chevron" />
            </summary>
            <dl className="mt-2 space-y-2 text-[0.9375rem]">
              {homes.map((h) => (
                <div key={h.name}>
                  <dt className="inline font-semibold text-navy">{h.name}</dt>
                  <dd className="inline text-slate">
                    {" "}
                    · {lakh(h.purchaseCharges)} in purchase charges and {lakh(h.repairs)} in repairs. {h.carpetSqFt} sq ft, move in
                    after {h.moveInWeeks} weeks.
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
    </section>
  );
}
