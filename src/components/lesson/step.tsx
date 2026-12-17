import type { ReactNode } from "react";

/** One part of a lesson. In step mode each Step becomes one screen. */
export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3" data-step={title}>
      <h2 className="text-xs font-semibold tracking-wide text-on-accent-subtle uppercase">{title}</h2>
      <div className="lesson-prose">{children}</div>
    </section>
  );
}
