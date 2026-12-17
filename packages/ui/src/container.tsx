import type { ComponentPropsWithoutRef } from "react";
import { cn } from "./cn";

export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("mx-auto w-full max-w-[105rem] px-4 sm:px-6 lg:px-10 2xl:px-12", className)} {...props} />;
}
