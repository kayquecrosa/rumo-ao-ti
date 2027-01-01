"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { dayOf } from "@/lib/dates";
import { db } from "@/lib/db";
import { REVIEW_PASS_RATIO } from "@/lib/game/rules";
import { getCompletedMissions } from "@/lib/progress";
import { getCards } from "@/lib/review/session";
import { answerCard, REVIEW_SIZE } from "@/lib/review/srs";
import { getUser } from "@/lib/session";

const inputSchema = z
  .array(z.object({ slug: z.string().max(100), choice: z.string().max(100) }))
  .min(1)
  .max(REVIEW_SIZE);

export type ReviewResult = { ok: true; correct: number; total: number; passed: boolean; xp: number } | { ok: false; error: string };

/** Saves a finished review and moves each card to its next day. */
export async function submitReview(input: z.input<typeof inputSchema>): Promise<ReviewResult> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sua sessão expirou. Entre de novo para salvar a revisão." };

  const parsed = inputSchema.safeParse(input);
  const [learned, cards] = await Promise.all([getCompletedMissions(user.id), getCards(user.id)]);
  const answers = parsed.success ? parsed.data : [];
  // The whole session must be there: a review with only the easy cards does not count.
  const isComplete =
    answers.length === Math.min(REVIEW_SIZE, learned.size) &&
    new Set(answers.map((answer) => answer.slug)).size === answers.length &&
    answers.every((answer) => learned.has(answer.slug));
  if (answers.length === 0 || !isComplete) return { ok: false, error: "A revisão mudou. Comece de novo." };

  const today = dayOf();
  const total = answers.length;
  let correct = 0;
  let xp = 0;
  const updates = [];
  for (const { slug, choice } of answers) {
    const isRight = choice === slug;
    if (isRight) correct += 1;
    const next = answerCard(cards.get(slug), isRight, today);
    if (!next) continue;
    if (isRight) xp += 1; // 1 XP per card, once a day.
    updates.push(
      db.flashcard.upsert({
        where: { userId_missionSlug: { userId: user.id, missionSlug: slug } },
        create: { userId: user.id, missionSlug: slug, ...next },
        update: next,
      }),
    );
  }
  await db.$transaction([
    ...updates,
    db.flashcardReview.create({ data: { userId: user.id, day: today, total, correct, xp } }),
  ]);

  revalidatePath("/dashboard");
  return { ok: true, correct, total, passed: correct / total >= REVIEW_PASS_RATIO, xp };
}
