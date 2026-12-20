import Link from "next/link";
import type { Tool } from "@/lib/content/tools";

/** Calculator card: the buyer's question leads, then the tool's name, one line and a labelled example. */
export function ToolCard({ tool, headingLevel = "h3" }: { tool: Tool; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article data-testid="tool-card" className="nh-card flex h-full flex-col">
      <p className="font-semibold text-teal">{tool.question}</p>
      <Heading className="t-h3 mt-1">
        <Link href={`/calculators/${tool.slug}`} className="nh-card-link hover:underline hover:underline-offset-[3px]">
          {tool.title}
        </Link>
      </Heading>
      <p className="mt-2 mb-4 flex-1 text-[0.9375rem] text-slate">{tool.short}</p>
      <div className="mt-auto rounded-md bg-paper px-3 py-2">
        <p className="text-xs text-slate">Example: {tool.sample.label}</p>
        <p className="font-semibold text-navy tabular-nums">{tool.sample.value}</p>
      </div>
    </article>
  );
}
