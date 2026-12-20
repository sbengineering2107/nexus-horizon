import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Boundary } from "./links";

/**
 * Inner-page opening: breadcrumb, one H1 and a short introduction (redesign guide section 04).
 * `warm` uses the warm surface for hubs; reading pages stay white. A major boundary closes it (04B).
 */
export function PageHeader({
  crumbs,
  title,
  eyebrow,
  lead,
  warm = false,
  children,
  wide = false,
}: {
  crumbs: Crumb[];
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  lead?: React.ReactNode;
  warm?: boolean;
  /** Content under the introduction (meta, actions). */
  children?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <>
    <section className={warm ? "bg-paper" : "bg-white"}>
      <div className="nh-wrap pt-6 pb-10 md:pt-8 md:pb-12">
        <Breadcrumbs items={crumbs} />
        {eyebrow && <p className="t-label mt-8 text-teal">{eyebrow}</p>}
        <h1 className={`t-h1 ${eyebrow ? "mt-2" : "mt-8"} ${wide ? "max-w-[56rem]" : "max-w-[48rem]"}`}>{title}</h1>
        {lead && <div className="t-lead mt-4 max-w-[46rem]">{lead}</div>}
        {children}
      </div>
    </section>
    <Boundary />
    </>
  );
}
