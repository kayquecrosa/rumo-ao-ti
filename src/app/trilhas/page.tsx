import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle, EmptyState } from "@/components/ui/card";
import { getTracks } from "@/lib/content";

export const metadata: Metadata = { title: "Trilhas | Rumo ao TI" };

export default function TracksPage() {
  const tracks = getTracks();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Trilhas</h1>
        <p className="mt-1 text-muted">Uma aula nova 3 vezes por semana. Sem prova, não conta.</p>
      </header>

      {tracks.map((track) => (
        <Card key={track.slug}>
          <div className="flex items-start justify-between gap-3">
            <CardTitle>{track.title}</CardTitle>
            <Badge>{track.modules.reduce((sum, m) => sum + m.lessons.length, 0)} aulas</Badge>
          </div>
          <CardDescription>{track.description}</CardDescription>

          <div className="mt-4 flex flex-col gap-4">
            {track.modules.length === 0 ? (
              <EmptyState title="Em breve" description="Os módulos desta trilha ainda vão ser escritos." />
            ) : (
              track.modules.map((module) => (
                <div key={module.slug}>
                  <p className="text-sm font-semibold">
                    Módulo {module.order}: {module.title}
                  </p>
                  <ol className="mt-2 flex flex-col gap-1">
                    {module.lessons.map((lesson) => (
                      <li key={lesson.slug}>
                        <Link
                          href={`/aulas/${lesson.slug}`}
                          className="flex items-center justify-between gap-3 rounded-md px-3 py-2.5 hover:bg-accent-subtle outline-focus-ring focus-visible:outline-2"
                        >
                          <span>
                            {lesson.order}. {lesson.title}
                          </span>
                          <span className="shrink-0 text-sm text-muted">{lesson.minutes} min</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
              ))
            )}
          </div>
        </Card>
      ))}
    </main>
  );
}
