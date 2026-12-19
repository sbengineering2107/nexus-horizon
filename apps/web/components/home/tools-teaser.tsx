import Link from "next/link";
import { getTools } from "@/lib/content/tools";
import { ToolCard } from "@/components/tools/tool-card";

export function ToolsTeaser() {
  return (
    <section aria-labelledby="tools-heading" className="nh-section bg-white">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[40rem]">
            <h2 id="tools-heading" className="t-h2">
              Know the full cost before you visit
            </h2>
            <p className="mt-3 text-slate">
              Free calculators for what you can borrow, what you will pay each month and on the day, and what a property
              could earn.
            </p>
          </div>
          <Link href="/calculators" className="nh-link inline-flex min-h-11 items-center font-semibold">
            All calculators
          </Link>
        </div>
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
