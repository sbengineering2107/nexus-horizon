import Link from "next/link";
import { Logo } from "./logo";
import { HeaderNav } from "./header-nav";
import { projectsListed } from "@/lib/projects/data";
import { MENU_EXTRA, PRIMARY_NAV, PROJECTS_NAV } from "@/lib/nav";
import { siteConfig } from "@/site.config";
import { callHref } from "@/lib/cta";
import { Icon } from "@/components/shared/icons";

/** Header phone label without the country code, as printed in the guide: "87884 32367". */
const localPhone = siteConfig.phone.replace(/^\+91\s*/, "");

/**
 * One static header for every route (redesign guide section 04): 64 px below 768 px, two rows
 * (104 px) at 768–1023 px, 72 px from 1024 px and 80 px from 1280 px. The callback request lives
 * in each page; the header carries the destinations and a direct phone link from 768 px.
 */
export async function SiteHeader() {
  // "New projects" appears only once real projects are published (samples in preview builds).
  const listed = await projectsListed();
  const items = listed ? [PROJECTS_NAV, ...PRIMARY_NAV] : PRIMARY_NAV;
  return (
    <header data-site-header className="nh-head">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-teal"
      >
        Skip to content
      </a>
      <HeaderNav
        items={items}
        extra={MENU_EXTRA}
        brand={
          <Link href="/" data-brand className="nh-brand">
            <Logo preload />
          </Link>
        }
        phone={
          <a href={callHref} data-phone className="nh-phone" aria-label={`Call ${localPhone}`}>
            <Icon name="phone" />
            <span className="whitespace-nowrap">{localPhone}</span>
          </a>
        }
      />
    </header>
  );
}
