import Link from "next/link";
import { ConsultLink } from "@/components/contact/consult-link";
import { Logo } from "./logo";
import { HeaderNav } from "./header-nav";
import { leadsEnabled } from "@/lib/leads/store";
import { projectsListed } from "@/lib/projects/data";
import { CALL_LABEL, MENU_EXTRA, PRIMARY_NAV, PROJECTS_NAV } from "@/lib/nav";

/**
 * White header with a bottom rule: 64 px below 1200 px, 80 px from 1200 px. The callback action
 * shows from 768 px; below that the mobile contact bar and in-page actions carry it.
 */
export async function SiteHeader() {
  // "New projects" appears once real projects are published (samples only in preview builds).
  const listed = await projectsListed();
  const nav = listed ? [PROJECTS_NAV, ...PRIMARY_NAV] : PRIMARY_NAV;
  const menu = [...nav, ...MENU_EXTRA];
  const callClass = "nh-btn nh-btn-primary hidden !min-h-11 whitespace-nowrap md:inline-flex";
  return (
    <header data-site-header className="sticky top-0 z-40 border-b border-line bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:rounded-md focus:bg-navy focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <div className="nh-wrap relative flex min-h-16 items-center gap-6 nav:min-h-20">
        <Link href="/" className="shrink-0 rounded-sm">
          <Logo preload />
        </Link>
        <HeaderNav
          items={nav}
          menuItems={menu}
          call={
            leadsEnabled() ? (
              <Link href="/contact" data-primary-cta className={callClass}>
                {CALL_LABEL}
              </Link>
            ) : (
              <ConsultLink data-primary-cta className={callClass}>
                {CALL_LABEL}
              </ConsultLink>
            )
          }
        />
      </div>
    </header>
  );
}
