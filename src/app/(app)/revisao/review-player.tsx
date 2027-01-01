"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { cn } from "@/lib/cn";
import type { Question } from "@/lib/review/session";
import { submitReview, type ReviewResult } from "./actions";

type Answer = { slug: string; choice: string };

/** One question at a time: read the definition, choose the term, see the answer. */
export function ReviewPlayer({ initialQuestions }: { initialQuestions: Question[] }) {
  // Kept for the whole session: if the server renders the page again, the questions must not change midway.
  const [questions] = useState(initialQuestions);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const question = questions[Math.min(answers.length, questions.length - 1)];
  const isLast = answers.length === questions.length - 1;
  const term = (slug: string, from = question) => from.options.find((option) => option.slug === slug)?.term;

  useEffect(() => {
    headingRef.current?.focus();
  }, [answers.length, result]);

  function save(all: Answer[]) {
    startTransition(async () => {
      try {
        setResult(await submitReview(all));
      } catch {
        setResult({ ok: false, error: "Sem conexão. Suas respostas continuam aqui." });
      }
    });
  }

  function next() {
    const all = [...answers, { slug: question.slug, choice: choice! }];
    if (isLast) {
      save(all);
      return;
    }
    setAnswers(all);
    setChoice(null);
    window.scrollTo({ top: 0 });
  }

  if (result?.ok) {
    const all = [...answers, { slug: question.slug, choice: choice! }];
    const wrong = questions.filter((item) => all.find((answer) => answer.slug === item.slug)?.choice !== item.slug);
    return (
      <>
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
          {result.passed ? "Revisão feita!" : "Quase lá."}
        </h1>
        <Card className="text-center">
          <p className="text-5xl font-black text-accent tabular-nums">
            {result.correct}/{result.total}
          </p>
          <p className="mt-2">
            {result.passed
              ? "Esta parte da meta de hoje está cumprida."
              : "A meta pede 80% de acerto. Veja os termos abaixo e tente de novo."}
          </p>
          {result.xp > 0 && <p className="mt-1 font-bold text-accent">+{result.xp} XP</p>}
        </Card>
        {wrong.length > 0 && (
          <section>
            <h2 className="font-bold">Para olhar de novo</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {wrong.map((item) => (
                <li key={item.slug} className="rounded-md border border-border bg-surface p-3">
                  <p className="font-semibold" lang="en">
                    {term(item.slug, item)}
                  </p>
                  <p className="text-sm text-muted">{item.definition}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="flex flex-col gap-3">
          {!result.passed && (
            <Button onClick={() => window.location.reload()}>
              Revisar de novo
            </Button>
          )}
          <LinkButton href="/dashboard" variant={result.passed ? "primary" : "secondary"}>
            Voltar ao painel
          </LinkButton>
        </div>
      </>
    );
  }

  const isRight = choice === question.slug;
  return (
    <>
      <div>
        <p className="text-sm font-bold text-muted tabular-nums">
          Revisão: {answers.length + 1} de {questions.length}
        </p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${((answers.length + (choice ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      </div>
      <h1 ref={headingRef} tabIndex={-1} className="text-sm font-semibold text-muted outline-none">
        Qual termo é este?
      </h1>
      <p className="text-lg leading-relaxed font-semibold">{question.definition}</p>
      <div className="flex flex-col gap-3">
        {question.options.map((option) => {
          const isAnswer = option.slug === question.slug;
          return (
            <button
              key={option.slug}
              type="button"
              lang="en"
              disabled={choice !== null}
              onClick={() => setChoice(option.slug)}
              className={cn(
                "flex min-h-14 items-center justify-between gap-3 rounded-lg border-2 bg-surface px-4 py-3 text-left font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                choice === null && "border-border-strong hover:bg-accent-subtle",
                choice !== null && isAnswer && "border-success bg-success-subtle text-success",
                choice === option.slug && !isAnswer && "border-danger bg-danger-subtle text-danger",
                choice !== null && choice !== option.slug && !isAnswer && "border-border text-muted",
              )}
            >
              {option.term}
              {choice !== null && isAnswer && <span aria-hidden="true">✓</span>}
              {choice === option.slug && !isAnswer && <span aria-hidden="true">✕</span>}
            </button>
          );
        })}
      </div>
      <div role="status" className={cn("font-semibold", isRight ? "text-success" : "text-danger")}>
        {choice && (isRight ? "Certo!" : `Não foi desta vez. É ${term(question.slug)}.`)}
        {result && !result.ok && <p className="text-danger">{result.error}</p>}
      </div>
      {choice && (
        <Button className="h-12 text-lg" loading={isPending} onClick={next}>
          {isLast ? "Ver resultado" : "Próximo"}
        </Button>
      )}
    </>
  );
}
