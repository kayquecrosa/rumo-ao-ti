"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getMission } from "@/lib/content";
import { startOfToday } from "@/lib/dates";
import { db } from "@/lib/db";
import { gradeAnswer } from "@/lib/grading/grade-answer";
import { ANSWER_MAX, ANSWER_MIN, DAILY_GRADING_LIMIT, type Grade, type GradeResult } from "@/lib/grading/rules";
import { getUser } from "@/lib/session";
import { maxXpBeforeBoss, XP } from "@/lib/xp";

// A Server Action is a public endpoint, so it never trusts what arrives.
const inputSchema = z.object({
  slug: z.string().max(100),
  answer: z.string().trim().min(ANSWER_MIN).max(ANSWER_MAX),
  earnedXp: z.number().int().min(0),
});

/** Grades the boss answer, saves the attempt and, if it passes, completes the mission. */
export async function submitBossAnswer(input: z.input<typeof inputSchema>): Promise<GradeResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sua sessão expirou. Copie sua resposta e entre de novo." };

  const parsed = inputSchema.safeParse(input);
  const mission = parsed.success ? getMission(parsed.data.slug) : undefined;
  if (!parsed.success || !mission) {
    return { ok: false, error: `Escreva entre ${ANSWER_MIN} e ${ANSWER_MAX} caracteres.` };
  }
  const { answer, earnedXp } = parsed.data;

  const attemptsToday = await db.missionAttempt.count({
    where: { userId: user.id, createdAt: { gte: startOfToday() } },
  });
  if (attemptsToday >= DAILY_GRADING_LIMIT) {
    return { ok: false, error: `Você já usou as ${DAILY_GRADING_LIMIT} correções de hoje. Volte amanhã.` };
  }

  let grade: Grade;
  try {
    grade = await gradeAnswer(mission, answer);
  } catch (error) {
    // Nothing is saved, so a failure on our side never counts as an attempt.
    console.error("Boss grading failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "A correção falhou, e esta tentativa não contou. Tente de novo." };
  }

  const xp = Math.min(earnedXp, maxXpBeforeBoss(mission.quiz.items.length)) + XP.boss;
  await db.$transaction([
    db.missionAttempt.create({
      data: {
        userId: user.id,
        missionSlug: mission.slug,
        answer,
        termsScore: grade.terms,
        conceptScore: grade.concept,
        clarityScore: grade.clarity,
        passed: grade.passed,
        feedback: grade.feedback,
        missing: grade.missing,
      },
    }),
    // Playing again never gives XP twice: an existing row is left as it is.
    ...(grade.passed
      ? [
          db.missionCompletion.createMany({
            data: [{ userId: user.id, missionSlug: mission.slug, xp }],
            skipDuplicates: true,
          }),
        ]
      : []),
  ]);

  if (grade.passed) revalidatePath("/trilhas");
  return { ok: true, grade };
}
