import Link from "next/link";
import { getAreasByZone, ZONES } from "@/lib/content/areas";
import { getPostsByCategory } from "@/lib/content/blog";
import { AreaLinks } from "@/components/areas/area-links";

/** Area comparisons first, then every West and East Pune guide. */
export function AreaCards() {
  const pairs = getPostsByCategory("area-comparisons");
  return (
    <section id="areas" aria-labelledby="areas-heading" className="nh-section bg-white">
      <div className="nh-wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[40rem]">
            <h2 id="areas-heading" className="t-h2">
              Choosing between Pune areas
            </h2>
            <p className="mt-3 text-slate">
              Side-by-side comparisons, then guides to 28 micro-markets across West and East Pune: what each is known
              for, how it connects, and who it suits.
            </p>
          </div>
          <Link href="/pune" className="nh-link inline-flex min-h-11 items-center font-semibold">
            All area guides
          </Link>
        </div>
        {pairs.length > 0 && (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {pairs.map((p) => (
              <li key={p.slug} className="nh-card max-w-[42.5rem]">
                <p className="t-label text-teal">Area comparison</p>
                <h3 className="t-h3 mt-2">
                  <Link href={`/blog/${p.slug}`} className="nh-card-link hover:underline hover:underline-offset-[3px]">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-2 text-[0.9375rem] text-slate">{p.description}</p>
              </li>
            ))}
          </ul>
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
