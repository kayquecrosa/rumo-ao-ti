import { Diagram } from "@/components/diagrams";
import { Card } from "@/components/ui/card";
import { termStepTitles } from "@/lib/content";
import type { Term } from "@/lib/content/schema";
import { Step } from "./step";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-md font-bold">{title}</h3>
      {children}
    </div>
  );
}

/**
 * The two screens of a key term:
 * 1. "O que é": definition, drawing, why it exists, when to use it.
 * 2. "Na prática": how to use it, step by step, and a real example.
 */
export function TermScreens({ term, position, total }: { term: Term; position: number; total: number }) {
  const titles = termStepTitles(term);
  const counter = `Termo ${position} de ${total}`;

  return (
    <>
      <Step title={titles.about}>
        <p className="text-sm text-muted">{counter} · o que é</p>
        <Card className="p-4">
          <p className="text-xl font-bold tracking-tight" lang="en">
            {term.term}
          </p>
          <p className="mt-2 leading-relaxed">{term.definition}</p>
        </Card>
        {term.diagram && <Diagram id={term.diagram} />}
        <Block title="Por que existe">
          <p>{term.why}</p>
        </Block>
        <Block title="Quando usar">
          <p>{term.when}</p>
        </Block>
      </Step>

      <Step title={titles.practice}>
        <p className="text-sm text-muted">{counter} · na prática</p>
        <Block title="Como usar">
          <ol>
            {term.how.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </Block>
        <Card className="border-l-4 border-l-accent p-4">
          <p className="text-xs font-semibold tracking-wide text-on-accent-subtle uppercase">
            Exemplo: {term.example.context}
          </p>
          <p className="mt-2 leading-relaxed">{term.example.story}</p>
        </Card>
        <p className="text-sm text-muted">
          Fonte:{" "}
          {term.source.url ? (
            <a href={term.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
              {term.source.name}
            </a>
          ) : (
            term.source.name
          )}
        </p>
      </Step>
    </>
  );
}
