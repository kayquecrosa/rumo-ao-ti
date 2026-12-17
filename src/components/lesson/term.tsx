import type { ReactNode } from "react";
import { getGlossary } from "@/lib/content";

/**
 * A key term inside a lesson. The loader already checked that it exists,
 * so the definition is always found. (Tap-to-define comes in the next step.)
 */
export function Term({ id, children }: { id?: string; children: ReactNode }) {
  const key = (id ?? String(children)).toLowerCase();
  const entry = getGlossary().find((item) => item.term.toLowerCase() === key);
  return (
    <span
      className="rounded-sm border-b-2 border-dashed border-on-accent-subtle bg-accent-subtle px-0.5 font-semibold text-on-accent-subtle"
      title={entry?.definition}
    >
      {children}
    </span>
  );
}
