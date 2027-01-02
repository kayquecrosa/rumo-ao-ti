"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getMission } from "@/lib/content";
import { db } from "@/lib/db";
import { gradeAnswer } from "@/lib/grading/grade-answer";
import { gradingLimitError } from "@/lib/grading/limit";
import { ANSWER_MAX, ANSWER_MIN, type Grade, type GradeResult } from "@/lib/grading/rules";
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

  const limitError = await gradingLimitError(user.id);
  if (limitError) return { ok: false, error: limitError };

  const previousAttempts = await db.missionAttempt.count({ where: { userId: user.id, missionSlug: mission.slug } });

  let grade: Grade;
  try {
    grade = await gradeAnswer(mission, answer);
  } catch (error) {
    // Nothing is saved, so a failure on our side never counts as an attempt.
    console.error("Boss grading failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "A correção falhou, e esta tentativa não contou. Tente de novo." };
  }

  const bossXp = grade.passed ? XP.boss + (previousAttempts === 0 ? XP.bossFirstTry : 0) : 0;
  const xpBeforeBoss = Math.min(earnedXp, maxXpBeforeBoss(mission.quiz.items.length));
  const xp = xpBeforeBoss + bossXp;
  const key = { userId: user.id, missionSlug: mission.slug };
  const position = { screen: "boss", quizIndex: 0, xp: xpBeforeBoss, answer };
  const [, completion] = await db.$transaction([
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
    db.missionCompletion.createMany({
      data: grade.passed ? [{ userId: user.id, missionSlug: mission.slug, xp }] : [],
      skipDuplicates: true,
    }),
    // A finished mission has nothing to resume. After a failed attempt, the answer stays ready to improve.
    grade.passed
      ? db.missionPosition.deleteMany({ where: key })
      : db.missionPosition.upsert({
          where: { userId_missionSlug: key },
          create: { ...key, ...position },
          update: position,
        }),
  ]);

  if (grade.passed) {
    revalidatePath("/trilhas");
    revalidatePath("/dashboard");
  }
  return { ok: true, grade, xp: bossXp, isNew: completion.count > 0 };
}
