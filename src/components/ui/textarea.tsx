import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

type TextareaProps = ComponentProps<"textarea"> & {
  /** Visible label. Required: a placeholder is not a label. */
  label: string;
  hint?: string;
};

export function Textarea({ label, hint, id, className, ...props }: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hintId = `${textareaId}-hint`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={textareaId} className="text-sm font-semibold">
        {label}
      </label>
      <textarea
        id={textareaId}
        aria-describedby={hint ? hintId : undefined}
        className={cn(
          "min-h-36 rounded-md border border-border-strong bg-surface px-3 py-2 text-md leading-relaxed text-foreground",
          "placeholder:text-muted",
          "outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
