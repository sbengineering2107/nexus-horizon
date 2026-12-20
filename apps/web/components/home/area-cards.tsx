import { getAreasByZone, ZONES } from "@/lib/content/areas";
import { getPostsByCategory } from "@/lib/content/blog";
import { AreaLinks } from "@/components/areas/area-links";
import { NextLink } from "@/components/shared/links";
import { GuideRows } from "./guide-rows";

/** Area comparisons first, then every West and East Pune guide. */
export function AreaCards() {
  const pairs = getPostsByCategory("area-comparisons");
  return (
    <section id="areas" aria-labelledby="areas-heading" className="nh-section">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h2 id="areas-heading" className="t-h2">
            Choosing between Pune areas
          </h2>
          <NextLink href="/pune">See all 28 area guides</NextLink>
        </div>
        <p className="mt-2 max-w-[40rem] text-slate">
          Side-by-side comparisons, then guides to 28 micro-markets across West and East Pune: what each is known for, how
          it connects, and who it suits.
        </p>
        {pairs.length > 0 && (
          <div className="mt-6">
            <GuideRows posts={pairs} />
          </div>
        )}
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {ZONES.map((z) => {
            const list = getAreasByZone(z.id);
            return (
              <div key={z.id} className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="t-h3">{z.name}</h3>
                  <p className="t-meta text-slate">{list.length} areas</p>
                </div>
                <p className="mt-2 text-[0.9375rem] text-slate">{z.intro}</p>
                <div className="mt-4">
                  <AreaLinks zone={z.id} areas={list} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
