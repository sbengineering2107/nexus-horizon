import remarkGfm from "remark-gfm";
import { defineCollection, defineConfig, s } from "velite";

export const SERVICE_SLUGS = ["new-projects", "ready-to-move", "resale", "commercial"] as const;

const services = defineCollection({
  name: "Service",
  pattern: "services/*.mdx",
  schema: s.object({
    slug: s.enum(SERVICE_SLUGS),
    title: s.string().min(3).max(80),
    summary: s.string().min(20).max(300),
    seoTitle: s.string().min(10).max(70),
    seoDescription: s.string().min(70).max(160),
    order: s.number().int(),
    updated: s.isodate(),
    faqs: s.array(s.object({ q: s.string().min(5), a: s.string().min(20) })).min(3),
    body: s.mdx(),
    /** Markdown source, for llms-full.txt. */
    raw: s.raw(),
  }),
});

const areas = defineCollection({
  name: "Area",
  pattern: "areas/*.json",
  schema: s.object({
    slug: s.string().regex(/^[a-z]+(-[a-z]+)*$/),
    name: s.string().min(3).max(40),
    zone: s.enum(["west", "east"]),
    order: s.number().int(),
    civicBody: s.enum(["PMC", "PCMC", "PMRDA", "Mixed"]),
    civicNote: s.string().min(10).max(260),
    summary: s.string().min(40).max(240),
    knownFor: s.array(s.string().min(5).max(110)).min(2).max(4),
    connectivity: s.array(s.string().min(5).max(120)).min(1).max(4),
    suits: s.string().min(20).max(180),
    nearby: s.array(s.string()).min(2).max(5),
    sources: s.array(s.string().url()).min(1),
    updated: s.isodate(),
  }),
});

export const BLOG_CATEGORIES = ["buying-guides", "costs-and-loans", "area-comparisons", "commercial-and-investment"] as const;
export const TOOL_SLUGS = [
  "loan-eligibility-calculator",
  "home-loan-calculator",
  "emi-calculator",
  "loan-transfer-calculator",
  "stamp-duty-calculator",
  "rental-yield-calculator",
] as const;

const posts = defineCollection({
  name: "Post",
  pattern: "blog/*.mdx",
  schema: s.object({
    slug: s.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title: s.string().min(10).max(90),
    seoTitle: s.string().min(10).max(62),
    description: s.string().min(110).max(160),
    category: s.enum(BLOG_CATEGORIES),
    published: s.isodate(),
    updated: s.isodate(),
    summary: s.string().min(60).max(320),
    related: s
      .object({
        services: s.array(s.enum(SERVICE_SLUGS)).default([]),
        areas: s.array(s.string()).default([]),
        tools: s.array(s.enum(TOOL_SLUGS)).default([]),
      })
      .default({ services: [], areas: [], tools: [] }),
    faqs: s.array(s.object({ q: s.string().min(5), a: s.string().min(20) })).min(3).max(6),
    sources: s.array(s.string().url()).min(2),
    /** Non-official references shown to readers, each checked against the text (lib/content/references.ts). */
    references: s
      .array(
        s.object({
          url: s.string().url().startsWith("https://"),
          publisher: s.string().min(2).max(60),
          title: s.string().min(5).max(160),
          kind: s.enum(["listing", "research", "institution", "news", "commentary", "encyclopedia"]),
          supports: s.string().min(10).max(260),
        }),
      )
      .default([]),
    /** When the references were last checked. */
    referencesChecked: s.isodate().optional(),
    /** The guide's own short video, shown above the article (files in public/video). */
    video: s
      .object({
        src: s.string().regex(/^\/video\/[a-z0-9-]+\.mp4$/),
        poster: s.string().regex(/^\/video\/[a-z0-9-]+\.jpg$/),
        title: s.string().min(10).max(100),
        description: s.string().min(40).max(500),
        seconds: s.number().int().positive(),
        width: s.number().int().positive(),
        height: s.number().int().positive(),
      })
      .optional(),
    metadata: s.metadata(),
    body: s.mdx(),
    /** Markdown source, for llms-full.txt. */
    raw: s.raw(),
  }),
});

/* ---------------------------------------------------------------------------------------------- */
/**
 * Rehype step for MDX tables (redesign guide section 12). For each table it:
 * - adds a caption (a per-article label where one is set, otherwise the heading above the table);
 * - marks column headers scope="col" and turns each row's first cell into a row header (scope="row");
 * - fills a visually blank corner header with a meaningful label ("Measure", or as set per article);
 * - records the column count (data-cols) for the minimum scroll width, and marks numeric columns
 *   (data-num) so amounts align right.
 * Text in the cells is never changed.
 */
type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

/** Per-article captions and corner labels, keyed by file name without extension. */
const ARTICLE: Record<string, { captions?: string[]; corner?: string }> = {
  "new-vs-ready-to-move-vs-resale-flat-pune": { corner: "Factor" },
  "cheap-fast-or-good-flat-pune": { corner: "Factor" },
  "rental-yield-in-pune": {
    captions: ["Market evidence: rental yield in Pune", "Annual costs in the worked example", "Historical growth by micro-market, 2021–24"],
  },
};

const text = (n: Node): string => (n.type === "text" ? (n.value ?? "") : (n.children ?? []).map(text).join(""));
const els = (n: Node, tag: string): Node[] => (n.children ?? []).filter((c) => c.type === "element" && c.tagName === tag);
const NUMERIC = /^(?:[~≈<>]\s?)?(?:₹\s?)?[\d.,]+(?:\s?(?:%|lakh|crore|cr|l|k|sq ft|months?|years?|weeks?)\b)?[\d.,%\s–\-+()a-z₹]*$/i;
const isNumeric = (s: string) => s.trim() !== "" && /\d/.test(s) && s.length <= 40 && NUMERIC.test(s.trim());

function rehypeTables() {
  return (tree: Node, file: { path?: string; history?: string[] }) => {
    const path = file.path ?? file.history?.at(-1) ?? "";
    const slug = path.split(/[\\/]/).pop()?.replace(/\.mdx?$/, "") ?? "";
    const cfg = ARTICLE[slug] ?? {};
    let heading = "";
    let index = 0;

    const visit = (node: Node) => {
      for (const child of node.children ?? []) {
        if (child.type !== "element") continue;
        if (child.tagName === "h2" || child.tagName === "h3") heading = text(child).trim();
        if (child.tagName === "table") {
          const own = cfg.captions?.[index];
          decorate(child, own ?? heading, cfg.corner ?? "Measure", own === undefined);
          index++;
          continue;
        }
        visit(child);
      }
    };

    const decorate = (table: Node, caption: string, corner: string, repeatsHeading: boolean) => {
      const thead = els(table, "thead")[0];
      const tbody = els(table, "tbody")[0];
      const headRow = thead ? els(thead, "tr")[0] : undefined;
      const headCells = headRow ? els(headRow, "th") : [];
      const bodyRows = tbody ? els(tbody, "tr") : [];
      const cols = headCells.length;

      // Columns where every body cell (after the first column) is a number or amount.
      const numericCol = headCells.map((_, c) => c > 0 && bodyRows.length > 0 && bodyRows.every((r) => isNumeric(text((r.children ?? []).filter((x) => x.type === "element")[c] ?? { type: "text", value: "" }))));

      headCells.forEach((th, c) => {
        th.properties = { ...th.properties, scope: "col", ...(numericCol[c] ? { dataNum: "" } : {}) };
        if (c === 0 && text(th).trim() === "") th.children = [{ type: "text", value: corner }];
      });
      for (const row of bodyRows) {
        const cells = (row.children ?? []).filter((x) => x.type === "element");
        cells.forEach((cell, c) => {
          if (c === 0) {
            cell.tagName = "th";
            cell.properties = { ...cell.properties, scope: "row" };
          } else if (numericCol[c]) {
            cell.properties = { ...cell.properties, dataNum: "" };
          }
        });
      }
      table.properties = { ...table.properties, className: ["nh-table"], dataCols: String(cols), dataLabel: caption || "Table" };
      // A caption that only repeats the heading above is kept for screen readers, not shown twice.
      if (caption) table.children = [{ type: "element", tagName: "caption", properties: repeatsHeading ? { className: ["sr-only"] } : {}, children: [{ type: "text", value: caption }] }, ...(table.children ?? [])];
    };

    visit(tree);
  };
}

export default defineConfig({
  mdx: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeTables] },
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: { services, areas, posts },
  // Fail the build on any schema error instead of skipping the entry.
  strict: true,
});
