import Image from "next/image";
import logoHeader from "@/assets/brand/logo-header.png";
import iconBadge from "@/assets/brand/icon-badge.png";

/**
 * Approved header artwork (nexus-header.png, 1600 × 500, on white, with its own clear space).
 * Used as-is: no recolouring, cropping, tracing or redrawing; the intrinsic 16:5 ratio is kept.
 * 136 px wide below 1200 px, 168 px from 1200 px (redesign guide section 04).
 */
export function Logo({ preload = false }: { preload?: boolean }) {
  return (
    <Image
      src={logoHeader}
      alt="Nexus Horizon Advisors"
      preload={preload}
      sizes="(min-width: 1200px) 168px, 136px"
      className="h-auto w-[136px] nav:w-[168px]"
    />
  );
}

/** Square badge icon, for compact brand contexts on dark backgrounds only. */
export function LogoBadge({ className = "h-12 w-12" }: { className?: string }) {
  return <Image src={iconBadge} alt="" data-brand="badge" sizes="48px" className={className} />;
}
