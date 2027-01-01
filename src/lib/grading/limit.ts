import "server-only";
import { startOfToday } from "@/lib/dates";
import { db } from "@/lib/db";
import { DAILY_GRADING_LIMIT } from "./rules";

/** Missions and projects share one daily limit, which protects against loops and surprise bills. */
export async function gradingLimitError(userId: string): Promise<string | null> {
  const where = { userId, createdAt: { gte: startOfToday() } };
  const [answers, projects] = await Promise.all([db.missionAttempt.count({ where }), db.projectSubmission.count({ where })]);
  return answers + projects >= DAILY_GRADING_LIMIT
    ? `Você já usou as ${DAILY_GRADING_LIMIT} correções de hoje. Volte amanhã.`
    : null;
}
