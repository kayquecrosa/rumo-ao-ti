import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { buttonStyles } from "./button";

type LinkButtonProps = ComponentProps<typeof Link> & NonNullable<Parameters<typeof buttonStyles>[0]>;

/** Looks like a button but goes to a page, so it stays a real link (open in new tab, right semantics). */
export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
