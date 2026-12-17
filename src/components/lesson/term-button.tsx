"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * A key term you can tap to read its definition, on phone or desktop.
 * The definition opens right below the term, so it never covers the text.
 */
export function TermButton({ term, definition, children }: { term: string; definition: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="cursor-pointer rounded-sm border-b-2 border-dashed border-on-accent-subtle bg-accent-subtle px-0.5 font-semibold text-on-accent-subtle outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-1"
      >
        {children}
      </button>
      {open && (
        <span
          id={id}
          role="note"
          className="my-2 block rounded-md bg-foreground px-3 py-2.5 text-sm leading-relaxed font-normal text-background"
        >
          <span className="font-semibold text-accent-subtle">{term}:</span> {definition}
        </span>
      )}
    </>
  );
}
