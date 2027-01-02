import "server-only";
import { cache } from "react";
import { addDays, dayOf } from "@/lib/dates";
import { db } from "@/lib/db";
import { computeGame, type GameState } from "@/lib/game/engine";
import { positionSchema, type MissionPosition } from "@/lib/mission-position";

/** Slugs of the missions the user has completed. */
export const getCompletedMissions = cache(async (userId: string): Promise<Set<string>> => {
  const rows = await db.missionCompletion.findMany({ where: { userId }, select: { missionSlug: true } });
  return new Set(rows.map((row) => row.missionSlug));
});

/** Remembers where the learner is in a mission. One row per mission, replaced every time. */
export async function savePosition(userId: string, missionSlug: string, position: MissionPosition): Promise<void> {
  await db.missionPosition.upsert({
    where: { userId_missionSlug: { userId, missionSlug } },
    create: { userId, missionSlug, ...position },
    update: position,
  });
}

/** Where the learner stopped, or null to start from the beginning. "maxXp" is the most XP possible before the boss. */
export async function getPosition(userId: string, missionSlug: string, maxXp: number): Promise<MissionPosition | null> {
  const where = { userId, missionSlug };
  const row = await db.missionPosition.findUnique({ where: { userId_missionSlug: where } });
  if (row) return positionSchema.safeParse(row).data ?? null;

  // Attempts made before positions were saved: the learner had already reached the interview.
  const [last, completion] = await Promise.all([
    db.missionAttempt.findFirst({ where, orderBy: { createdAt: "desc" }, select: { answer: true } }),
    db.missionCompletion.findUnique({ where: { userId_missionSlug: where }, select: { xp: true } }),
  ]);
  return last && !completion ? { screen: "boss", quizIndex: 0, xp: maxXp, answer: last.answer } : null;
}

/** Keys of the projects already approved, with the moment of the first approval. */
export const getApprovedProjects = cache(async (userId: string): Promise<Map<string, Date>> => {
  const rows = await db.projectSubmission.findMany({
    where: { userId, passed: true },
    orderBy: { createdAt: "asc" },
    distinct: ["projectKey"],
    select: { projectKey: true, createdAt: true },
  });
  return new Map(rows.map((row) => [row.projectKey, row.createdAt]));
});

/** Loads the whole history and replays it. A few rows a day, so this stays fast for years. */
export async function getGame(userId: string, today = dayOf()): Promise<GameState> {
  const [studyDays, reviews, missions, projects] = await Promise.all([
    db.studyDay.findMany({ where: { userId }, select: { day: true, activeSeconds: true } }),
    db.flashcardReview.findMany({ where: { userId }, select: { day: true, total: true, correct: true, xp: true } }),
    db.missionCompletion.findMany({ where: { userId }, select: { completedAt: true, xp: true } }),
    getApprovedProjects(userId),
  ]);
  return computeGame(
    {
      studyDays,
      reviews,
      missions: missions.map((row) => ({ day: dayOf(row.completedAt), xp: row.xp })),
      projects: [...projects.values()].map((date) => ({ day: dayOf(date) })),
    },
    today,
  );
}

const MAX_SECONDS_PER_PING = 120;

/** Adds active time to today, never more than the time that passed since the last ping. */
export async function addActiveSeconds(userId: string, seconds: number, now = new Date()): Promise<void> {
  const day = dayOf(now);
  // The last ping can be from yesterday, when studying across midnight.
  const last = await db.studyDay.findFirst({
    where: { userId, day: { gte: addDays(day, -1) } },
    orderBy: { lastPingAt: "desc" },
    select: { lastPingAt: true },
  });
  const elapsed = last ? Math.ceil((now.getTime() - last.lastPingAt.getTime()) / 1000) : MAX_SECONDS_PER_PING;
  const credit = Math.max(0, Math.min(seconds, MAX_SECONDS_PER_PING, elapsed));
  await db.studyDay.upsert({
    where: { userId_day: { userId, day } },
    create: { userId, day, activeSeconds: credit, lastPingAt: now },
    update: { activeSeconds: { increment: credit }, lastPingAt: now },
  });
}
