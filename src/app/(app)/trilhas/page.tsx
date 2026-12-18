import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle, EmptyState } from "@/components/ui/card";
import { getTracks } from "@/lib/content";

export const metadata: Metadata = { title: "Trilhas | Rumo ao TI" };

export default function TracksPage() {
  const tracks = getTracks();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Trilhas</h1>
        <p className="mt-1 text-muted">Missões de 5 minutos: você aprende fazendo, no celular ou no computador.</p>
      </header>

      {tracks.map((track) => {
        const total = track.modules.reduce((sum, trackModule) => sum + trackModule.missions.length, 0);
        return (
          <Card key={track.slug}>
            <div className="flex items-start justify-between gap-3">
              <CardTitle>{track.title}</CardTitle>
              <Badge>{total} missões</Badge>
            </div>
            <CardDescription>{track.description}</CardDescription>

            <div className="mt-4 flex flex-col gap-4">
              {track.modules.length === 0 ? (
                <EmptyState title="Em breve" description="As missões desta trilha ainda vão ser criadas." />
              ) : (
                track.modules.map((trackModule) => (
                  <div key={trackModule.slug}>
                    <p className="text-sm font-semibold">
                      Módulo {trackModule.order}: {trackModule.title}
                    </p>
                    <ol className="mt-2 flex flex-col gap-1">
                      {trackModule.missions.map((mission) => (
                        <li key={mission.slug}>
                          <Link
                            href={`/missoes/${mission.slug}`}
                            className="flex items-center gap-3 rounded-md px-3 py-2.5 outline-focus-ring hover:bg-accent-subtle focus-visible:outline-2"
                          >
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-sm font-bold text-on-accent-subtle">
                              {mission.order}
                            </span>
                            <span className="flex min-w-0 flex-col">
                              <span className="font-semibold" lang="en">
                                {mission.term.term}
                              </span>
                              <span className="truncate text-sm text-muted">{mission.title}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))
              )}
            </div>
          </Card>
        );
      })}
    </main>
  );
}
