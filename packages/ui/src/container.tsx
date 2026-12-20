import type { ComponentPropsWithoutRef } from "react";
import { cn } from "./cn";

/**
 * Centred content area: 1200 px maximum, outer gutters of 16 / 24 / 32 / 40 / 56 px
 * (set by --nh-gutter in globals.css). Content measures 358, 704, 944 and 1200 px
 * at 390, 768, 1024 and 1440 px.
 */
export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("nh-wrap", className)} {...props} />;
}
