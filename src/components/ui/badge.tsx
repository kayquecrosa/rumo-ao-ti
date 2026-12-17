import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const tones = {
  neutral: "border border-border-strong text-foreground",
  accent: "bg-accent-subtle text-on-accent-subtle",
  success: "bg-success-subtle text-success",
  danger: "bg-danger-subtle text-danger",
} as const;

type BadgeProps = ComponentProps<"span"> & { tone?: keyof typeof tones };

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
