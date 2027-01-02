import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { getAllMissions, getProjects, type Project } from "@/lib/content";
import { db } from "@/lib/db";
import { getCompletedMissions } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { ProjectForm } from "./project-form";
import { ProjectGradeView } from "./project-grade";

type Props = PageProps<"/projetos/[track]/[module]">;

async function findProject(params: Props["params"]) {
  const { track, module: moduleSlug } = await params;
  return getProjects().find((project) => project.key === `${track}/${moduleSlug}`);
}

export function generateStaticParams() {
  return getProjects().map((project) => ({ track: project.trackSlug, module: project.moduleSlug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject(params);
  return { title: `${project?.title ?? "Projeto"} | Rumo ao TI` };
}

export default async function ProjectPage({ params }: Props) {
  const project = await findProject(params);
  if (!project) notFound();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <header>
        <p className="text-sm font-semibold text-muted">Projeto do módulo: {project.moduleTitle}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{project.title}</h1>
        {project.capstone && (
          <Badge tone="accent" className="mt-2">
            Projeto principal do portfólio
          </Badge>
        )}
        <p className="mt-3 text-lg leading-relaxed">{project.pitch}</p>
      </header>
      <Card>
        <CardTitle>O que precisa aparecer</CardTitle>
        <ul className="mt-3 flex flex-col gap-2">
          {project.checklist.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden="true" className="text-accent">
                •
              </span>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          <span className="font-semibold text-foreground">Entrega:</span> {project.deliverable}
        </p>
      </Card>
      <Suspense fallback={<p className="text-muted">Carregando sua entrega</p>}>
        <Delivery project={project} />
      </Suspense>
    </main>
  );
}

async function Delivery({ project }: { project: Project }) {
  const user = await requireUser();
  const last = await db.projectSubmission.findFirst({
    where: { userId: user.id, projectKey: project.key },
    orderBy: { createdAt: "desc" },
  });
  const approved = last?.passed
    ? true
    : (await db.projectSubmission.count({ where: { userId: user.id, projectKey: project.key, passed: true } })) > 0;
  const completed = await getCompletedMissions(user.id);
  const missions = getAllMissions().filter(
    (mission) => mission.trackSlug === project.trackSlug && mission.moduleSlug === project.moduleSlug,
  );
  const next = missions.find((mission) => !completed.has(mission.slug));
  const done = missions.filter((mission) => completed.has(mission.slug)).length;
  return (
    <>
      {next && !approved && (
        <Card className="flex flex-col items-start gap-3">
          <CardTitle>Faça as missões antes</CardTitle>
          <p>
            Este projeto usa o que você aprende nas missões deste módulo. Você fez {done} de {missions.length}. Pode ler o
            projeto agora e voltar quando terminar.
          </p>
          <LinkButton href={`/missoes/${next.slug}`}>
            {done === 0 ? "Começar" : "Continuar"}: <span lang="en">{next.term.term}</span>
          </LinkButton>
        </Card>
      )}
      {approved && (
        <p className="rounded-lg bg-success-subtle px-4 py-3 font-semibold text-success">
          ✓ Projeto aprovado. Você pode enviar uma versão melhor quando quiser.
        </p>
      )}
      {last && (
        <section aria-label="Última correção">
          <ProjectGradeView
            checklist={project.checklist}
            grade={{
              process: last.processScore,
              decisions: last.decisionsScore,
              clarity: last.clarityScore,
              total: last.processScore + last.decisionsScore + last.clarityScore,
              checklist: last.checklist,
              passed: last.passed,
              feedback: last.feedback,
              missing: last.missing,
            }}
          />
        </section>
      )}
      <ProjectForm
        projectKey={project.key}
        initial={{
          link: last?.link ?? "",
          problem: last?.problem ?? "",
          process: last?.process ?? "",
          decisions: last?.decisions ?? "",
          result: last?.result ?? "",
          learnings: last?.learnings ?? "",
          isPublic: last?.isPublic ?? true,
        }}
      />
    </>
  );
}
