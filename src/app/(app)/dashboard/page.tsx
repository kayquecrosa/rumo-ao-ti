import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { getAllMissions } from "@/lib/content";
import { DAILY_GOAL_MINUTES, WEEKLY_GOAL_MISSIONS } from "@/lib/game/rules";
import { getCompletedMissions, getGame } from "@/lib/progress";
import { REVIEW_SIZE } from "@/lib/review/srs";
import { requireUser } from "@/lib/session";
import { WeekStrip } from "./week-strip";

export const metadata: Metadata = { title: "Painel | Rumo ao TI" };

const MORE = [
  { href: "/projects", label: "Meus projetos", detail: "Seu portfólio público" },
  { href: "/certificacoes", label: "Certificações", detail: "Cursos de fora e prazos" },
  { href: "/configuracoes", label: "Configurações", detail: "Lembretes, tema e sair" },
];

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-8">
      {/* The progress is read at request time, so it streams in behind Suspense. */}
      <Suspense fallback={<DashboardLoading />}>
        <Today />
      </Suspense>
      <nav aria-label="Mais" className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface">
        {MORE.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-5 py-3 outline-focus-ring -outline-offset-2 last:border-b-0 hover:bg-accent-subtle focus-visible:outline-2"
          >
            <span>
              <span className="block font-semibold">{link.label}</span>
              <span className="block text-sm text-muted">{link.detail}</span>
            </span>
            <span aria-hidden="true" className="text-muted">
              ›
            </span>
          </Link>
        ))}
      </nav>
    </main>
  );
}

function DashboardLoading() {
  return (
    <Card>
      <p className="sr-only">Carregando seu painel</p>
      <ProgressBar label="Tempo de estudo" />
    </Card>
  );
}

async function Today() {
  const user = await requireUser();
  const [game, completed] = await Promise.all([getGame(user.id), getCompletedMissions(user.id)]);
  const next = getAllMissions().find((mission) => !completed.has(mission.slug));
  const hasCards = completed.size > 0;
  const reviewFirst = hasCards && !game.reviewPassed;
  const minutesLeft = Math.max(0, DAILY_GOAL_MINUTES - game.minutesToday);

  const status = game.goalMet
    ? "Meta de hoje cumprida. Sua sequência está garantida."
    : !hasCards
      ? "Comece por uma missão. Ela libera a sua primeira revisão."
      : [
          minutesLeft > 0 && `${minutesLeft} min de estudo`,
          !game.reviewPassed && "a revisão com 80% de acerto",
        ]
          .filter(Boolean)
          .join(" e ")
          .replace(/^/, "Falta: ") + ".";

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Olá, {user.name.split(" ")[0]}</h1>

      <Card className={game.goalMet ? "border-success" : undefined}>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Meta de hoje</h2>
          <Badge tone={game.goalMet ? "success" : "neutral"}>{game.goalMet ? "✓ Cumprida" : "Em andamento"}</Badge>
        </div>
        <p className="mt-1 text-sm text-muted">{status}</p>
        <ProgressBar
          className="mt-4"
          label="Tempo de estudo"
          value={game.minutesToday}
          max={DAILY_GOAL_MINUTES}
          valueText={`${game.minutesToday} de ${DAILY_GOAL_MINUTES} min`}
          tone={game.minutesToday >= DAILY_GOAL_MINUTES ? "success" : "accent"}
        />
        <p className="mt-3 flex justify-between gap-2 text-sm">
          <span className="font-semibold">Revisão dos termos</span>
          <span className={game.reviewPassed ? "font-semibold text-success" : "text-muted"}>
            {game.reviewPassed ? "✓ Feita" : hasCards ? "Ainda não" : "Depois da 1ª missão"}
          </span>
        </p>
        <div className="mt-5 flex flex-col gap-3">
          {reviewFirst && (
            <LinkButton href="/revisao">
              Revisar {Math.min(REVIEW_SIZE, completed.size)} {completed.size === 1 ? "termo" : "termos"}
            </LinkButton>
          )}
          {next && (
            <LinkButton href={`/missoes/${next.slug}`} variant={reviewFirst ? "secondary" : "primary"}>
              <span className="truncate">
                Próxima missão: <span lang="en">{next.term.term.replace(/ \(.*\)/, "")}</span>
              </span>
            </LinkButton>
          )}
          {!reviewFirst && hasCards && (
            <LinkButton href="/revisao" variant={next ? "secondary" : "primary"}>
              Praticar de novo
            </LinkButton>
          )}
        </div>
      </Card>

      <Card>
        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-sm text-muted">Sequência</dt>
            <dd className="text-3xl font-extrabold tabular-nums">
              <span aria-hidden="true">🔥</span> {game.streak} <span className="text-md font-semibold">{game.streak === 1 ? "dia" : "dias"}</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Pontos</dt>
            <dd className="text-3xl font-extrabold text-accent tabular-nums">
              {game.xp.toLocaleString("pt-BR")} <span className="text-md font-semibold">XP</span>
            </dd>
          </div>
        </dl>
        <WeekStrip week={game.week} today={game.today} />
        <p className="mt-3 text-sm text-muted">
          {game.freezeAvailable
            ? "Você tem 1 folga nesta semana. Ela é usada sozinha se você faltar um dia."
            : "A folga desta semana já foi usada. A próxima chega na segunda."}
        </p>
      </Card>

      <Card>
        <CardTitle>Meta da semana</CardTitle>
        <CardDescription>
          {game.weeklyGoalMet
            ? "Cumprida: +50 XP. Missões a mais são bônus."
            : `${WEEKLY_GOAL_MISSIONS} missões ou 1 projeto aprovado até domingo valem +50 XP.`}
        </CardDescription>
        <ProgressBar
          className="mt-4"
          label={game.projectThisWeek ? "Projeto aprovado" : "Missões aprovadas"}
          value={game.projectThisWeek ? WEEKLY_GOAL_MISSIONS : Math.min(game.missionsThisWeek, WEEKLY_GOAL_MISSIONS)}
          max={WEEKLY_GOAL_MISSIONS}
          valueText={game.projectThisWeek ? "Entregue" : `${game.missionsThisWeek} de ${WEEKLY_GOAL_MISSIONS}`}
          tone={game.weeklyGoalMet ? "success" : "accent"}
        />
      </Card>
    </>
  );
}
