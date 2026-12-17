import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Step } from "@/components/lesson/step";
import { Term } from "@/components/lesson/term";
import { Card } from "@/components/ui/card";
import { getAllLessons, getLesson } from "@/lib/content";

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

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <Link href="/trilhas" className="text-sm text-muted hover:text-foreground">
        ← Trilhas
      </Link>
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{lesson.title}</h1>
        <p className="mt-1 text-sm text-muted">{lesson.minutes} min de leitura</p>
      </header>

      <Card>
        <p>
          <span className="font-semibold">Objetivo:</span> {lesson.objective}
        </p>
      </Card>

      <div className="flex flex-col gap-8">
        <Content components={{ Step, Term }} />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-semibold tracking-wide text-on-accent-subtle uppercase">Termos-chave</h2>
        <dl className="flex flex-col gap-3">
          {lesson.terms.map((term) => (
            <Card key={term.term} className="p-4">
              <dt className="font-semibold">{term.term}</dt>
              <dd className="mt-1 text-sm text-muted">{term.definition}</dd>
            </Card>
          ))}
        </dl>
      </section>
    </main>
  );
}
