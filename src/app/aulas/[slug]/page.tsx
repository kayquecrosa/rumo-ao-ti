import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Step } from "@/components/lesson/step";
import { LessonStepper } from "@/components/lesson/stepper";
import { Term } from "@/components/lesson/term";
import { Badge } from "@/components/ui/badge";
import { Card, EmptyState } from "@/components/ui/card";
import { FIXED_STEPS, getAllLessons, getLesson } from "@/lib/content";

// Lessons are static content: every lesson page is generated at build time.
export function generateStaticParams() {
  return getAllLessons().map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({ params }: PageProps<"/aulas/[slug]">): Promise<Metadata> {
  const lesson = getLesson((await params).slug);
  return { title: lesson ? `${lesson.title} | Rumo ao TI` : "Aula | Rumo ao TI" };
}

export default async function LessonPage({ params }: PageProps<"/aulas/[slug]">) {
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();

  const { default: Content } = await import(`../../../../content/tracks/${lesson.contentPath}.mdx`);
  const titles = [
    FIXED_STEPS.objective,
    ...lesson.steps,
    FIXED_STEPS.terms,
    FIXED_STEPS.flashcards,
    FIXED_STEPS.exercise,
  ];

  return (
    // Bottom padding keeps the last lines above the fixed navigation bar.
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pt-8 pb-36">
      <Link href="/trilhas" className="self-start text-sm text-muted hover:text-foreground">
        ← Trilhas
      </Link>
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{lesson.title}</h1>
        <p className="mt-1 text-sm text-muted">{lesson.minutes} min de leitura</p>
      </header>

      <LessonStepper titles={titles}>
        <Step title={FIXED_STEPS.objective}>
          <Card>
            <p className="text-lg leading-relaxed">{lesson.objective}</p>
          </Card>
          <p className="text-sm text-muted">
            Toque nos termos destacados para ver a definição. No fim, você responde uma pergunta de entrevista.
          </p>
        </Step>

        <Content components={{ Step, Term }} />

        <Step title={FIXED_STEPS.terms}>
          <dl className="flex flex-col gap-3">
            {lesson.terms.map((term) => (
              <Card key={term.term} className="p-4">
                <dt className="font-semibold">{term.term}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted">{term.definition}</dd>
              </Card>
            ))}
          </dl>
        </Step>

        <Step title={FIXED_STEPS.flashcards}>
          <EmptyState
            title="Flashcards em breve"
            description="Na próxima etapa, os termos desta aula viram flashcards. Você precisa de 80% de acerto para liberar o exercício."
          />
        </Step>

        <Step title={FIXED_STEPS.exercise}>
          <Card>
            <Badge tone="accent">Pergunta de entrevista</Badge>
            <p className="mt-3 text-lg leading-relaxed font-semibold" lang="en">
              {lesson.exercise.question}
            </p>
            <p className="mt-3 text-sm text-muted">
              Use os termos: {lesson.exercise.mustMention.join(", ")}.
            </p>
          </Card>
          <p className="text-sm text-muted">
            A correção automática por IA chega na Etapa 5. Por enquanto, responda em voz alta, como numa entrevista.
          </p>
        </Step>
      </LessonStepper>
    </main>
  );
}
