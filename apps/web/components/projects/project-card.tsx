import Image from "next/image";
import Link from "next/link";
import { Building2 } from "lucide-react";
import type { ProjectView } from "@/lib/projects/types";
import { bhkLabel, possessionValue, priceRange, rateRange, slipLabel, STATUS_LABEL } from "@/lib/projects/format";

export type CardProject = Pick<
  ProjectView,
  | "slug"
  | "name"
  | "developerName"
  | "areaName"
  | "status"
  | "possession"
  | "possessionLatest"
  | "rera"
  | "towers"
  | "priceMin"
  | "priceMax"
  | "rateMin"
  | "rateMax"
  | "bhks"
  | "carpetMin"
  | "carpetMax"
  | "slip"
  | "booked"
  | "images"
  | "partner"
>;

/** One project in a list. Facts first: price on carpet area, MahaRERA status, possession. */
export function ProjectCard({ p, headingLevel = 2, compare }: { p: CardProject; headingLevel?: 2 | 3; compare?: React.ReactNode }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const img = p.images[0];
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white">
      {!img && (
        // No photo yet: a quiet placeholder of the same size, so cards in a row line up.
        <Link
          href={`/projects/${p.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 bg-[linear-gradient(160deg,var(--color-mist)_0%,var(--color-paper)_100%)] text-navy/60"
        >
          <Building2 size={40} strokeWidth={1.25} />
          <span className="text-xs tracking-wide text-slate">{p.areaName}, Pune</span>
        </Link>
      )}
      {img && (
        <Link href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true" className="block">
          <Image
            src={img.url}
            width={img.width}
            height={img.height}
            alt=""
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            quality={60}
            className="aspect-[16/10] w-full object-cover"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-slate">
          {p.areaName} · {STATUS_LABEL[p.status]}
        </p>
        <H className="mt-1 text-xl">
          <Link href={`/projects/${p.slug}`} className="text-navy-deep underline-offset-4 hover:underline">
            {p.name}
          </Link>
        </H>
        <p className="text-[0.95rem] text-slate">by {p.developerName}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[0.95rem]">
          <div>
            <dt className="text-sm text-slate">Price</dt>
            <dd className="font-semibold tabular-nums text-basalt">{priceRange(p)}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate">₹/sq ft carpet</dt>
            <dd className="font-semibold tabular-nums text-basalt">{rateRange(p)}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate">Homes</dt>
            <dd className="tabular-nums text-basalt">
              {bhkLabel(p.bhks)} · {p.carpetMin}–{p.carpetMax} sq ft
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate">Possession</dt>
            <dd className="text-basalt">{possessionValue(p)}</dd>
          </div>
        </dl>

        <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm text-basalt">
          <li className="flex items-start gap-2">
            <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${p.slip === 0 ? "bg-emerald-700" : p.slip === null ? "bg-mist-strong" : "bg-gold"}`} />
            {slipLabel(p)}
          </li>
          {p.booked !== null && (
            <li className="flex items-start gap-2 text-slate">
              <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-mist-strong" />
              {p.booked}% of flats booked (MahaRERA)
            </li>
          )}
        </ul>
        {compare && <div className="mt-auto pt-4">{compare}</div>}
      </div>
    </article>
  );
}
