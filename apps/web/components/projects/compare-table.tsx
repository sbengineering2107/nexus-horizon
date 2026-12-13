"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export type CompareRow = { label: string; values: Record<string, string> };
export type CompareProject = { slug: string; name: string };

const MAX = 3;

/** Side-by-side table; the chosen projects live in the address (?p=a,b,c) so a comparison can be shared. */
export function CompareTable({ projects, rows }: { projects: CompareProject[]; rows: CompareRow[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const known = new Set(projects.map((p) => p.slug));
  // The choice applies at once; the address follows so the comparison can be shared.
  const [chosen, setLocal] = useState(() =>
    (params.get("p") ?? "")
      .split(",")
      .filter((s) => known.has(s))
      .slice(0, MAX),
  );
  const setChosen = (list: string[]) => {
    setLocal(list);
    router.replace(list.length ? `${pathname}?p=${list.join(",")}` : pathname, { scroll: false });
  };
  const name = (slug: string) => projects.find((p) => p.slug === slug)!.name;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        {Array.from({ length: MAX }, (_, i) => (
          <div key={i} className="w-full sm:w-64">
            <label htmlFor={`cmp-${i}`} className="text-sm font-semibold text-basalt">
              Project {i + 1}
            </label>
            <select
              id={`cmp-${i}`}
              value={chosen[i] ?? ""}
              onChange={(e) => {
                const next = [...chosen];
                if (e.target.value) next[i] = e.target.value;
                else next.splice(i, 1);
                setChosen([...new Set(next.filter(Boolean))]);
              }}
              className="mt-1.5 w-full rounded-md border border-mist-strong bg-white px-3 py-2 text-[0.95rem]"
            >
              <option value="">{i < 2 ? "Choose a project" : "Optional third project"}</option>
              {projects.map((p) => (
                <option key={p.slug} value={p.slug} disabled={chosen.includes(p.slug) && chosen[i] !== p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {chosen.length < 2 ? (
        <p className="mt-8 text-slate">Choose at least two projects to compare.</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-[0.95rem]">
            <thead>
              <tr className="border-b border-line">
                <td className="w-48" />
                {chosen.map((s) => (
                  <th key={s} scope="col" className="px-4 py-3 text-left align-bottom text-lg font-semibold text-navy-deep">
                    <Link href={`/projects/${s}`} className="underline-offset-4 hover:underline">
                      {name(s)}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-4 text-left text-sm font-semibold text-slate">
                    {r.label}
                  </th>
                  {chosen.map((s) => (
                    <td key={s} className="px-4 py-3 tabular-nums text-basalt">
                      {r.values[s] ?? "–"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
