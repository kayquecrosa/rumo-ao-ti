import { cn } from "@/lib/cn";

type ProgressBarProps = {
  label: string;
  /** Leave undefined for the loading (indeterminate) state. */
  value?: number;
  max?: number;
  /** Text shown on the right, e.g. "12 de 30 min". Defaults to a percentage. */
  valueText?: string;
  tone?: "accent" | "success";
  className?: string;
};

export function ProgressBar({
  label,
  value,
  max = 100,
  valueText,
  tone = "accent",
  className,
}: ProgressBarProps) {
  const isLoading = value === undefined;
  const percent = isLoading ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  const text = isLoading ? "Carregando" : (valueText ?? `${Math.round(percent)}%`);

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-muted tabular-nums">{text}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={isLoading ? undefined : value}
        aria-valuetext={isLoading ? undefined : text}
        aria-busy={isLoading || undefined}
        className="h-2.5 overflow-hidden rounded-full bg-border"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
            tone === "success" ? "bg-success" : "bg-accent",
            isLoading && "w-1/3 animate-pulse",
          )}
          style={isLoading ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
