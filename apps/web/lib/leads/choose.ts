/*
 * "Help me choose" on the contact form: two answers, three areas to look at first. Which areas go
 * with which workplace comes from each area guide's own "suits" and "summary" text, and the reason
 * shown is that text, so the form never says more than the guide does.
 */

export const WORK_AREAS = [
  { value: "hinjewadi", label: "Hinjewadi", areas: ["Wakad", "Mahalunge", "Punawale", "Sus"] },
  { value: "baner-balewadi", label: "Baner or Balewadi", areas: ["Baner", "Balewadi", "Sus", "Mahalunge"] },
  { value: "kharadi", label: "Kharadi", areas: ["Kharadi", "Wadgaon Sheri", "Keshav Nagar", "Wagholi"] },
  { value: "hadapsar-magarpatta", label: "Hadapsar or Magarpatta", areas: ["Magarpatta", "Hadapsar", "Keshav Nagar", "Manjri"] },
  { value: "city-centre", label: "City centre", areas: ["Kothrud", "Koregaon Park", "Aundh"] },
  { value: "elsewhere", label: "Somewhere else", areas: [] },
] as const;

export type WorkArea = (typeof WORK_AREAS)[number]["value"];

/** Areas whose guide describes the housing or the area as newer. */
export const NEWER_AREAS: readonly string[] = ["Balewadi", "Keshav Nagar", "Mahalunge", "Manjri", "Punawale", "Sus", "Wagholi"];

export function suggestAreas(work: WorkArea, newer: boolean, limit = 3): string[] {
  const names: string[] = [...(WORK_AREAS.find((w) => w.value === work)?.areas ?? [])];
  if (newer) names.sort((a, b) => Number(NEWER_AREAS.includes(b)) - Number(NEWER_AREAS.includes(a)));
  return names.slice(0, limit);
}

/** One plain line for the team, saved with the buyer's message. */
export function choosingNote(work?: WorkArea, newerHomes?: "yes" | "any"): string | undefined {
  if (!work) return undefined;
  const place = WORK_AREAS.find((w) => w.value === work)!.label;
  const where = work === "elsewhere" ? "Works outside the listed areas" : `Works in ${work === "city-centre" ? "the city centre" : place}`;
  return `Help me choose: ${where}, ${newerHomes === "yes" ? "wants newer housing" : "no preference on newer housing"}.`;
}
