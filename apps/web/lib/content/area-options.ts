import { getAreas } from "./areas";

/** Area guides as "Preferred areas" choices for the enquiry forms, neighbours by name. */
export function getAreaOptions() {
  const guides = getAreas();
  return guides.map((a) => ({
    name: a.name,
    suits: a.suits,
    nearby: a.nearby.flatMap((slug) => guides.find((g) => g.slug === slug)?.name ?? []),
  }));
}
