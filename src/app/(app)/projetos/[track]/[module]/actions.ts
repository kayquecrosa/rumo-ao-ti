"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getProjects } from "@/lib/content";
import { db } from "@/lib/db";
import { gradeProject } from "@/lib/grading/grade-project";
import { gradingLimitError } from "@/lib/grading/limit";
import { CASE_FIELD_MAX, CASE_FIELD_MIN, type ProjectGrade, type ProjectResult } from "@/lib/grading/rules";
import { getUser } from "@/lib/session";

const field = z.string().trim().min(CASE_FIELD_MIN).max(CASE_FIELD_MAX);
const inputSchema = z.object({
  projectKey: z.string().max(200),
  // The link is shown on a public page, so only https is accepted (never "javascript:").
  link: z.url({ protocol: /^https$/, hostname: z.regexes.domain }).max(500),
  problem: field,
  process: field,
  decisions: field,
  result: field,
  learnings: field,
  isPublic: z.boolean(),
});

/** Grades a case study and saves the attempt. Passing completes the module project. */
export async function submitProject(input: z.input<typeof inputSchema>): Promise<ProjectResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sua sessão expirou. Copie seu texto e entre de novo." };

  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    const badLink = parsed.error.issues.some((issue) => issue.path[0] === "link");
    return {
      ok: false,
      error: badLink
        ? "Use um link completo, que comece com https://."
        : `Cada parte precisa ter entre ${CASE_FIELD_MIN} e ${CASE_FIELD_MAX} caracteres.`,
    };
  }
  const { projectKey, link, isPublic, ...study } = parsed.data;
  const project = getProjects().find((item) => item.key === projectKey);
  if (!project) return { ok: false, error: "Projeto não encontrado." };

  const limitError = await gradingLimitError(user.id);
  if (limitError) return { ok: false, error: limitError };

  let grade: ProjectGrade;
  try {
    grade = await gradeProject(project, link, study);
  } catch (error) {
    console.error("Project grading failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "A correção falhou, e esta tentativa não contou. Tente de novo." };
  }

  await db.projectSubmission.create({
    data: {
      userId: user.id,
      projectKey,
      link,
      isPublic,
      ...study,
      processScore: grade.process,
      decisionsScore: grade.decisions,
      clarityScore: grade.clarity,
      checklist: grade.checklist,
      passed: grade.passed,
      feedback: grade.feedback,
      missing: grade.missing,
    },
  });
  for (const path of ["/projects", "/trilhas", "/dashboard"]) revalidatePath(path);
  return { ok: true, grade };
}
