import type { ProjectView } from "./types";

/** Filtering and sorting for the listing page; pure so it runs in the browser too. */
export type Possession = "ready" | "within-1y" | "1-3y" | "3y-plus";
export type SortKey = "price" | "rate" | "possession" | "delay";

export type ProjectFilters = {
  area?: string;
  bhk?: number;
  budgetMax?: number;
  developer?: string;
  status?: ProjectView["status"];
  possession?: Possession;
  hideSlipped?: boolean;
};

const monthIndex = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y! * 12 + (m! - 1);
};

/** The fields filtering and sorting need, so the browser gets a trimmed copy of each project. */
export type Filterable = Pick<ProjectView, "name" | "area" | "developer" | "status" | "possession" | "slip" | "priceMin" | "rateMin"> & {
  prices: { rows: Pick<ProjectView["prices"]["rows"][number], "bhk" | "price" | "soldOut">[] };
};

export function possessionBucket(p: Filterable, today: Date): Possession | null {
  if (p.status === "ready") return "ready";
  if (!p.possession) return null;
  const months = monthIndex(p.possession) - (today.getFullYear() * 12 + today.getMonth());
  if (months <= 12) return "within-1y";
  if (months <= 36) return "1-3y";
  return "3y-plus";
}

export function filterProjects<T extends Filterable>(list: T[], f: ProjectFilters, today = new Date()): T[] {
  return list.filter((p) => {
    if (f.area && p.area !== f.area) return false;
    if (f.developer && p.developer !== f.developer) return false;
    if (f.status && p.status !== f.status) return false;
    if (f.possession && possessionBucket(p, today) !== f.possession) return false;
    if (f.hideSlipped && p.slip !== null && p.slip > 0) return false;
    // A project matches when at least one flat type meets both the BHK and the budget.
    if (f.bhk || f.budgetMax) {
      const fits = p.prices.rows.some((r) => (!f.bhk || r.bhk === f.bhk) && (!f.budgetMax || r.price <= f.budgetMax) && !r.soldOut);
      if (!fits) return false;
    }
    return true;
  });
}

export function sortProjects<T extends Filterable>(list: T[], key: SortKey): T[] {
  const by: Record<SortKey, (p: T) => number> = {
    price: (p) => p.priceMin,
    rate: (p) => p.rateMin,
    possession: (p) => (p.status === "ready" ? -1 : p.possession ? monthIndex(p.possession) : Number.MAX_SAFE_INTEGER),
    delay: (p) => p.slip ?? 0,
  };
  return [...list].sort((a, b) => by[key](a) - by[key](b) || a.name.localeCompare(b.name));
}
