import type { Term } from "@/lib/content/schema";

/** The full explanation of a term, shown inside "Estudar a fundo" and in the glossary. */
export function TermDetails({ term }: { term: Term }) {
  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed">
      <p>
        <span className="font-semibold">Definição:</span> {term.definition}
      </p>
      <p>
        <span className="font-semibold">Por que existe:</span> {term.why}
      </p>
      <p>
        <span className="font-semibold">Quando usar:</span> {term.when}
      </p>
      <div>
        <p className="font-semibold">Como usar:</p>
        <ol className="mt-1 flex list-decimal flex-col gap-1 pl-5">
          {term.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
      <p>
        <span className="font-semibold">Exemplo ({term.example.context}):</span> {term.example.story}
      </p>
      <p className="text-muted">
        Fonte:{" "}
        {term.source.url ? (
          <a href={term.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {term.source.name}
          </a>
        ) : (
          term.source.name
        )}
      </p>
    </div>
  );
}
