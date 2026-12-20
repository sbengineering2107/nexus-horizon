import { Slot } from "@radix-ui/react-slot";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost";

/** Spec section 04: primary navy 48 px, hover #253D59, press #101D30; secondary white with ink border. */
const variants: Record<Variant, string> = {
  primary: "bg-navy text-white hover:bg-navy-hover active:bg-navy-deep",
  secondary: "border border-navy bg-white text-navy hover:bg-paper active:bg-mist",
  ghost: "bg-transparent px-1 text-teal underline decoration-1 underline-offset-[3px] hover:decoration-2",
};

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: Variant;
  asChild?: boolean;
};

export function Button({ variant = "primary", asChild = false, className, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 py-3 text-base leading-[1.375] font-semibold transition-colors duration-150",
        "disabled:cursor-not-allowed disabled:opacity-70",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
