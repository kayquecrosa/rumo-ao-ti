import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, EmptyState } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { getProjects } from "@/lib/content";
import { db } from "@/lib/db";
import { CASE_FIELDS } from "@/lib/grading/rules";

export const metadata: Metadata = {
  title: "Projetos | Rumo ao TI",
  description: "Estudos de caso de UX, Design Engineering, AI Engineering, automação e segurança.",
};

/** Public portfolio: only approved case studies that were marked as public. */
export default function PublicProjectsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-12">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Projetos</h1>
        <p className="mt-2 text-lg text-muted">Problemas reais, com o processo, as decisões e o que eu faria diferente.</p>
      </header>
      <Suspense fallback={<p className="text-muted">Carregando projetos</p>}>
        <ProjectList />
      </Suspense>
      <LinkButton href="/" variant="secondary" className="self-start">
        Sobre a plataforma
      </LinkButton>
    </main>
  );
}

async function ProjectList() {
  await connection();
  // The newest approved version of each project decides, also about being public.
  const rows = await db.projectSubmission.findMany({
    where: { passed: true },
    orderBy: { createdAt: "desc" },
    distinct: ["projectKey"],
    select: { projectKey: true, link: true, isPublic: true, problem: true, process: true, decisions: true, result: true, learnings: true },
  });
  const approved = new Map(rows.filter((row) => row.isPublic).map((row) => [row.projectKey, row]));
  const projects = getProjects()
    .filter((project) => approved.has(project.key))
    .sort((a, b) => Number(b.capstone) - Number(a.capstone));

  if (projects.length === 0) {
    return <EmptyState title="Em breve" description="Os primeiros estudos de caso vão aparecer aqui." />;
  }
  return projects.map((project) => {
    const study = approved.get(project.key)!;
    return (
      <Card key={project.key}>
        <article>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight">{project.title}</h2>
            {project.capstone && <Badge tone="accent">Principal</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">{project.moduleTitle}</p>
          <dl className="mt-4 flex flex-col gap-4">
            {CASE_FIELDS.map(({ key, label }) => (
              <div key={key}>
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1 leading-relaxed whitespace-pre-line">{study[key]}</dd>
              </div>
            ))}
          </dl>
          <a
            href={study.link}
            target="_blank"
            rel="noreferrer nofollow"
            className="mt-4 inline-flex min-h-11 items-center font-semibold text-on-accent-subtle underline underline-offset-2 outline-focus-ring focus-visible:outline-2"
          >
            Ver o projeto
          </a>
        </article>
      </Card>
    );
  });
}
