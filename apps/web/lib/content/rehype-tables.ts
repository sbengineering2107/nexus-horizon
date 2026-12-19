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
  "rental-yield-in-pune": {
    captions: ["Market evidence: rental yield in Pune", "Annual costs in the worked example", "Historical growth by micro-market, 2021–24"],
  },
};

const text = (n: Node): string => (n.type === "text" ? (n.value ?? "") : (n.children ?? []).map(text).join(""));
const els = (n: Node, tag: string): Node[] => (n.children ?? []).filter((c) => c.type === "element" && c.tagName === tag);
const NUMERIC = /^(?:[~≈<>]\s?)?(?:₹\s?)?[\d.,]+(?:\s?(?:%|lakh|crore|cr|l|k|sq ft|months?|years?|weeks?)\b)?[\d.,%\s–\-+()a-z₹]*$/i;
const isNumeric = (s: string) => s.trim() !== "" && /\d/.test(s) && s.length <= 40 && NUMERIC.test(s.trim());

export function rehypeTables() {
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
