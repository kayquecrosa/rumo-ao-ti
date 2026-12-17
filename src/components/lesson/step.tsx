"use client";

import type { ReactNode } from "react";
import { stepHeadingId, useStepVisible } from "./stepper";

/** One screen of a lesson. In "Ver aula inteira" every step is visible. */
export function Step({ title, children }: { title: string; children: ReactNode }) {
  const visible = useStepVisible(title);
  return (
    <section hidden={!visible} aria-labelledby={stepHeadingId(title)} className="flex flex-col gap-3 py-2">
      <h2
        id={stepHeadingId(title)}
        // tabIndex -1: can receive focus from code, but is not a Tab stop.
        tabIndex={-1}
        className="text-xs font-semibold tracking-wide text-on-accent-subtle uppercase outline-none"
      >
        {title}
      </h2>
      <div className="lesson-prose">{children}</div>
    </section>
  );
}
