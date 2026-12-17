import type { ReactNode } from "react";
import { getGlossary } from "@/lib/content";
import { TermButton } from "./term-button";

/**
 * <Term> used inside lesson MDX. Runs on the server to look up the
 * definition, then hands it to the interactive button.
 * The loader already checked that every term exists.
 */
export function Term({ id, children }: { id?: string; children: ReactNode }) {
  const key = (id ?? String(children)).toLowerCase();
  const entry = getGlossary().find((item) => item.term.toLowerCase() === key);
  if (!entry) return <>{children}</>;
  return (
    <TermButton term={entry.term} definition={entry.definition}>
      {children}
    </TermButton>
  );
}
