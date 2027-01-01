import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle, EmptyState } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { getTracks } from "@/lib/content";
import { getApprovedProjects, getCompletedMissions } from "@/lib/progress";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Trilhas | Rumo ao TI" };

export default function TracksPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Trilhas</h1>
        <p className="mt-1 text-muted">Missões de 5 minutos: você aprende fazendo, no celular ou no computador.</p>
      </header>
      {/* The list shows at once. The progress needs the database, so it streams in after. */}
      <Suspense fallback={<TrackList completed={new Set()} approved={new Map()} />}>
        <TrackListWithProgress />
      </Suspense>
    </main>
  );
}

async function TrackListWithProgress() {
  const user = await requireUser();
  const [completed, approved] = await Promise.all([getCompletedMissions(user.id), getApprovedProjects(user.id)]);
  return <TrackList completed={completed} approved={approved} />;
}

function TrackList({ completed, approved }: { completed: Set<string>; approved: Map<string, Date> }) {
  const tracks = getTracks();
  const current = tracks
    .flatMap((track) => track.modules)
    .find((trackModule) => trackModule.missions.some((mission) => !completed.has(mission.slug)));
  return tracks.map((track) => {
    const missions = track.modules.flatMap((trackModule) => trackModule.missions);
    const done = missions.filter((mission) => completed.has(mission.slug)).length;
    return (
      <Card key={track.slug}>
        <div className="flex items-start justify-between gap-3">
          <CardTitle>{track.title}</CardTitle>
          <Badge tone={done > 0 ? "success" : "neutral"}>
            {done > 0 ? `${done} de ${missions.length} feitas` : `${missions.length} missões`}
          </Badge>
        </div>
        <CardDescription>{track.description}</CardDescription>

        <div className="mt-4 flex flex-col gap-1">
          {track.modules.length === 0 ? (
            <EmptyState title="Em breve" description="As missões desta trilha ainda vão ser criadas." />
          ) : (
            track.modules.map((trackModule) => {
              const moduleDone = trackModule.missions.filter((mission) => completed.has(mission.slug)).length;
              return (
                // Only the module you are studying starts open, so the page stays short.
                <details key={trackModule.slug} open={trackModule === current} className="group">
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 text-sm outline-focus-ring hover:bg-accent-subtle focus-visible:outline-2">
                    <span className="font-semibold">
                      Módulo {trackModule.order}: {trackModule.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-muted tabular-nums">
                      <span>
                        {moduleDone}/{trackModule.missions.length}
                        <span className="sr-only"> concluídas</span>
                      </span>
                      <span aria-hidden="true" className="transition-transform group-open:rotate-90 motion-reduce:transition-none">
                        ›
                      </span>
                    </span>
                  </summary>
                  <ol className="mt-2 flex flex-col gap-1">
                    {trackModule.missions.map((mission) => (
                      <li key={mission.slug}>
                        <Link
                          href={`/missoes/${mission.slug}`}
                          className="flex items-center gap-3 rounded-md px-3 py-2.5 outline-focus-ring hover:bg-accent-subtle focus-visible:outline-2"
                        >
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                              completed.has(mission.slug)
                                ? "bg-success-subtle text-success"
                                : "bg-accent-subtle text-on-accent-subtle",
                            )}
                          >
                            {completed.has(mission.slug) ? <span aria-hidden="true">✓</span> : mission.order}
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="font-semibold" lang="en">
                              {mission.term.term}
                            </span>
                            {completed.has(mission.slug) && <span className="sr-only">Concluída</span>}
                            <span className="truncate text-sm text-muted">{mission.title}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                  <Link
                    href={`/projetos/${trackModule.project.key}`}
                    className="mt-1 flex items-center gap-3 rounded-md border border-border px-3 py-2.5 outline-focus-ring hover:bg-accent-subtle focus-visible:outline-2"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                        approved.has(trackModule.project.key)
                          ? "bg-success-subtle text-success"
                          : "border border-border-strong text-muted",
                      )}
                    >
                      {approved.has(trackModule.project.key) ? "✓" : "★"}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm text-muted">
                        Projeto do módulo{approved.has(trackModule.project.key) ? ", aprovado" : ", +100 XP"}
                      </span>
                      <span className="font-semibold">{trackModule.project.title}</span>
                    </span>
                  </Link>
                </details>
              );
            })
          )}
        </div>
      </Card>
    );
  });
}
