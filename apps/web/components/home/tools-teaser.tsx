import { getTools } from "@/lib/content/tools";
import { ToolCard } from "@/components/tools/tool-card";
import { NextLink } from "@/components/shared/links";

export function ToolsTeaser() {
  return (
    <section aria-labelledby="tools-heading" className="nh-section">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h2 id="tools-heading" className="t-h2">
            Know the full cost before you visit
          </h2>
          <NextLink href="/calculators">Open all calculators</NextLink>
        </div>
        <p className="mt-2 max-w-[40rem] text-slate">
          Free calculators for what you can borrow, what you will pay each month and on the day, and what a property could
          earn.
        </p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {getTools().map((t) => (
            <li key={t.slug}>
              <ToolCard tool={t} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
