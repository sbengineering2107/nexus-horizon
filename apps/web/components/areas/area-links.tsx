import Link from "next/link";
import type { Area, Zone } from "@/lib/content/areas";

/** Wrapping list of area guide links for one zone; long names wrap rather than clip. */
export function AreaLinks({ zone, areas }: { zone: Zone; areas: Area[]; size?: "md" | "lg" }) {
  return (
    <ul data-zone={zone} className="flex flex-wrap gap-2">
      {areas.map((a) => (
        <li key={a.slug}>
          <Link href={`/pune/${a.slug}`} className="nh-chip !font-normal">
            {a.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
