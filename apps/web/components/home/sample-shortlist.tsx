import { SAMPLE_SHORTLIST, additionalCosts, estimatedTotal, lakh, sampleComparison } from "@/lib/home-sample";

/**
 * "Two homes, one budget": a fictional worked example so visitors see what a shortlist compares
 * before sharing anything (redesign guide section 05). Marked data-sample-shortlist so QA tools
 * do not count it as an article table.
 */
export function SampleShortlist() {
  const { config, region, homes } = SAMPLE_SHORTLIST;
  const [a, b] = homes;
  const c = sampleComparison();
  const num = "px-3 py-3 text-end tabular-nums";
  return (
    <section id="sample-shortlist" data-sample-shortlist aria-labelledby="sample-heading" className="nh-section bg-white">
      <div className="nh-wrap grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
        <div>
          <p className="t-label text-teal">Inside a sample shortlist</p>
          <h2 id="sample-heading" className="t-h2 mt-2">
            Two homes, one budget.
          </h2>
          <p className="mt-3 max-w-[32rem] text-slate">
            Which {config} costs less after repairs and purchase charges? The lower quote can be misleading.
          </p>
          <p className="mt-4 inline-block rounded-md bg-tint px-3 py-2 text-sm font-semibold text-teal">
            Fictional example · no properties are being advertised
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-line p-4 sm:p-6">
          <div className="nh-table-wrap !border-0">
            <table className="nh-table">
              <caption className="!px-0 !pt-0">
                {config} / {region} <span className="font-normal text-slate">· illustrative figures only</span>
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="!bg-white">
                    Example
                  </th>
                  {homes.map((h) => (
                    <th key={h.name} scope="col" data-num className="!bg-white">
                      {h.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="!font-normal">Quoted price</th>
                  {homes.map((h) => (
                    <td key={h.name} className={num}>
                      {lakh(h.quote)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="!font-normal">Additional costs</th>
                  {homes.map((h) => (
                    <td key={h.name} className={num}>
                      {lakh(additionalCosts(h))}
                    </td>
                  ))}
                </tr>
                <tr className="bg-tint">
                  <th scope="row" className="!text-teal">Estimated total</th>
                  {homes.map((h) => (
                    <td key={h.name} data-testid={`sample-total-${h.name.slice(-1).toLowerCase()}`} className={`${num} font-semibold text-teal`}>
                      {lakh(estimatedTotal(h))}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <details className="mt-4 border-t border-line pt-1">
            <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-teal underline underline-offset-[3px]">
              View the full cost breakdown
            </summary>
            <div className="nh-table-wrap mt-2 !border-0">
              <table className="nh-table">
                <caption className="sr-only">Full breakdown of the fictional example</caption>
                <thead>
                  <tr>
                    <th scope="col">Breakdown</th>
                    {homes.map((h) => (
                      <th key={h.name} scope="col" data-num>
                        {h.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row" className="!font-normal">Quote</th>
                    {homes.map((h) => (
                      <td key={h.name} className={num}>{lakh(h.quote)}</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="!font-normal">Purchase charges + repairs</th>
                    {homes.map((h) => (
                      <td key={h.name} className={num}>
                        {lakh(h.purchaseCharges)} + {lakh(h.repairs)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="!font-normal">Estimated total</th>
                    {homes.map((h) => (
                      <td key={h.name} className={`${num} font-semibold`}>{lakh(estimatedTotal(h))}</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="!font-normal">Carpet area / move-in</th>
                    {homes.map((h) => (
                      <td key={h.name} className={num}>
                        {h.carpetSqFt} sq ft / {h.moveInWeeks} weeks
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[0.9375rem] text-slate">
              {c.cheaper.name} is quoted {lakh(c.cheaper.quote - c.dearer.quote)} higher, yet costs {lakh(c.saving)} less in total
              because it needs fewer repairs and lower purchase charges. In exchange it has {c.spaceGap} sq ft less carpet
              area ({b.carpetSqFt} against {a.carpetSqFt} sq ft), and you could move in after {c.cheaper.moveInWeeks} weeks
              rather than {c.dearer.moveInWeeks}.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
