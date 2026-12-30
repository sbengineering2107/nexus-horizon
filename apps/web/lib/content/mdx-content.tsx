import * as runtime from "react/jsx-runtime";
import Link from "next/link";
import { isValidElement } from "react";
import { uniqueSlugger } from "@/lib/slug";
import { ScrollTable } from "@/components/shared/scroll-table";
import { PickTwo } from "@/components/blog/pick-two";

type MdxComponents = Record<string, React.ComponentType<Record<string, unknown>>>;
const cache = new Map<string, React.FC<{ components?: MdxComponents }>>();

/** Compile a Velite MDX function body once and reuse the resulting component. */
function getMdxComponent(code: string): React.FC<{ components?: MdxComponents }> {
  let component = cache.get(code);
  if (!component) {
    const fn = new Function(code);
    component = fn({ ...runtime }).default as React.FC<{ components?: MdxComponents }>;
    cache.set(code, component);
  }
  return component;
}

/** Plain text of rendered heading children, for stable fragment IDs. */
function textOf(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** Internal links use next/link (prefetch); anything else opens normally. */
function MdxLink({ href = "", ...rest }: React.ComponentProps<"a">) {
  if (href.startsWith("/") || href.startsWith("#")) return <Link href={href} {...rest} />;
  if (href.startsWith("tel:")) return <a href={href} {...rest} />;
  return <a href={href} rel="noopener" target="_blank" {...rest} />;
}

/** Data tables keep every row and column and scroll inside their own box when wider than the column. */
function MdxTable(props: React.ComponentProps<"table"> & { "data-label"?: string }) {
  return (
    <ScrollTable label={props["data-label"] ?? "Table"}>
      <table {...props} />
    </ScrollTable>
  );
}

/**
 * Renders a Velite-compiled MDX body. Server component. H2s get stable IDs from their text (an
 * ID already in the source is kept), matching the "On this page" links built by tocFromMarkdown.
 */
export function MdxContent({ code }: { code: string }) {
  const slug = uniqueSlugger();
  const H2 = ({ id, children, ...rest }: React.ComponentProps<"h2">) => (
    <h2 id={id ?? slug(textOf(children).replace(/\s+/g, " ").trim())} {...rest}>
      {children}
    </h2>
  );
  const components = { a: MdxLink, table: MdxTable, h2: H2, PickTwo } as unknown as MdxComponents;
  return getMdxComponent(code)({ components });
}
