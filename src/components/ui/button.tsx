import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

const variants = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary:
    "border border-border-strong bg-surface text-foreground hover:bg-accent-subtle",
  ghost: "text-foreground hover:bg-accent-subtle",
  danger: "bg-danger text-on-accent hover:opacity-90",
} as const;

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-md", // 44px: minimum touch target recommended by Apple
} as const;

/** The look of a button, shared with links that act like one (see LinkButton). */
export function buttonStyles({
  variant = "primary",
  size = "md",
}: { variant?: keyof typeof variants; size?: keyof typeof sizes } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap",
    "transition-colors duration-150 motion-reduce:transition-none",
    // Focus ring only for keyboard users (focus-visible), never removed.
    "outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
    variants[variant],
    sizes[size],
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
};

export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      // Loading also disables the button, so a form is never sent twice.
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonStyles({ variant, size }), "disabled:cursor-not-allowed disabled:opacity-50", className)}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}
