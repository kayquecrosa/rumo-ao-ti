"use client";

import { useOptimistic, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { CERTIFICATION_STATUSES, type CertificationStatus } from "@/lib/certifications";
import { setCertificationStatus } from "./actions";

export function StatusPicker({ slug, title, initial }: { slug: string; title: string; initial: CertificationStatus }) {
  const [saved, setSaved] = useState(initial);
  // Shows the choice at once and goes back by itself if saving fails.
  const [status, setOptimistic] = useOptimistic(saved);
  const [failed, setFailed] = useState(false);
  const [, startTransition] = useTransition();

  function choose(value: CertificationStatus) {
    startTransition(async () => {
      setOptimistic(value);
      const ok = await setCertificationStatus(slug, value).catch(() => false);
      setFailed(!ok);
      if (ok) setSaved(value);
    });
  }

  return (
    <div>
      <fieldset className="inline-flex rounded-md border border-border-strong bg-surface p-1">
        <legend className="sr-only">Situação: {title}</legend>
        {CERTIFICATION_STATUSES.map((option) => (
          <label
            key={option.value}
            className={cn(
              "inline-flex min-h-9 cursor-pointer items-center rounded-sm px-3 text-sm font-semibold",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring",
              status === option.value ? "bg-accent text-on-accent" : "text-muted hover:text-foreground",
            )}
          >
            <input
              type="radio"
              name={slug}
              checked={status === option.value}
              onChange={() => choose(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <p role="status" className="text-sm text-danger">
        {failed && "Não consegui salvar. Tente de novo."}
      </p>
    </div>
  );
}
