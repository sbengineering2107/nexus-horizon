import Link from "next/link";
import { Icon } from "./icons";

/**
 * Collection link beside a section heading ("Browse all guides"): underlined at rest with a
 * right arrow (redesign guide 04A).
 */
export function NextLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={`nh-next ${className}`}>
      <span className="nh-label">{children}</span>
      <Icon name="right" />
    </Link>
  );
}

/** Detail link to the next page ("Explore new projects"): soft tint, right arrow, 44 px minimum. */
export function RouteLink({ href, children, className = "", ...rest }: { href: string; children: React.ReactNode; className?: string } & Omit<React.ComponentProps<typeof Link>, "href" | "className" | "children">) {
  return (
    <Link href={href} className={`nh-route ${className}`} {...rest}>
      <span className="nh-label">{children}</span>
      <Icon name="right" />
    </Link>
  );
}

/** Major section boundary: one opaque 1 px slate line with a short decorative gold cap. */
export function Boundary({ className = "" }: { className?: string }) {
  return (
    <div className={`nh-wrap ${className}`} aria-hidden="true">
      <div className="nh-boundary" />
    </div>
  );
}
