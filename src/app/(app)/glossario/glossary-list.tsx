"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { EmptyState } from "@/components/ui/card";
import type { GlossaryEntry } from "@/lib/content";

/** Removes accents and case, so "usabilidade" and "Usabilidade" match. */
function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function GlossaryList({ entries }: { entries: GlossaryEntry[] }) {
  const [query, setQuery] = useState("");
  // Keeps typing smooth: the list updates right after each keystroke.
  const deferredQuery = useDeferredValue(query);
  const q = normalize(deferredQuery.trim());
  // Matches in the name or definition come first; then matches anywhere in
  // the explanation, so a search in Portuguese ("protótipo") still finds "prototype".
  const results = q
    ? entries
        .map((entry) => {
          const name = normalize(`${entry.term} ${(entry.aliases ?? []).join(" ")}`).includes(q);
          const main = name || normalize(entry.definition).includes(q);
          const full = main || normalize(`${entry.why} ${entry.when} ${entry.example.story}`).includes(q);
          return { entry, score: name ? 3 : main ? 2 : full ? 1 : 0 };
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((item) => item.entry)
    : entries;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="glossary-search" className="text-sm font-semibold">
          Buscar termo
        </label>
        <input
          id="glossary-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ex.: persona, protótipo, teste"
          autoComplete="off"
          className="h-11 rounded-md border border-border-strong bg-surface px-3 text-md text-foreground placeholder:text-muted outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
        />
        <p className="text-sm text-muted" aria-live="polite">
          {results.length} {results.length === 1 ? "termo" : "termos"}
        </p>
      </div>

      {results.length === 0 ? (
        <EmptyState title="Nenhum termo encontrado" description="Tente outra palavra, em português ou em inglês." />
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((entry) => (
            <li key={entry.term} className="rounded-lg border border-border bg-surface p-4">
              <p className="text-lg font-bold tracking-tight" lang="en">
                {entry.term}
              </p>
              <p className="mt-1 leading-relaxed">{entry.definition}</p>
              <details className="group mt-3">
                <summary className="cursor-pointer rounded-sm text-sm font-semibold text-on-accent-subtle outline-focus-ring focus-visible:outline-2">
                  Ver mais
                </summary>
                <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed">
                  <p>
                    <span className="font-semibold">Por que existe:</span> {entry.why}
                  </p>
                  <p>
                    <span className="font-semibold">Quando usar:</span> {entry.when}
                  </p>
                  <div>
                    <p className="font-semibold">Como usar:</p>
                    <ol className="mt-1 list-decimal pl-5">
                      {entry.how.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  <p>
                    <span className="font-semibold">Exemplo ({entry.example.context}):</span> {entry.example.story}
                  </p>
                  <p className="text-muted">Fonte: {entry.source.name}</p>
                </div>
              </details>
              <Link
                href={`/aulas/${entry.lesson.slug}`}
                className="mt-3 inline-block text-sm text-muted underline underline-offset-2 hover:text-foreground"
              >
                Aula: {entry.lesson.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
