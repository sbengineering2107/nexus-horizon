import type { ServiceSlug } from "./services";
import type { IconName } from "@/components/shared/icons";

/** Each service's icon and the tinted link label to its page (redesign guide v2, section 06 and V2). */
export const SERVICE_ROUTE: Record<ServiceSlug, { icon: IconName; label: string }> = {
  "new-projects": { icon: "tower", label: "Explore new projects" },
  "ready-to-move": { icon: "home", label: "See move-in checks" },
  resale: { icon: "key", label: "See resale services" },
  commercial: { icon: "briefcase", label: "Explore office advisory" },
};
