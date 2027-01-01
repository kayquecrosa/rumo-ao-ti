import { connection } from "next/server";
import { getAllMissions } from "@/lib/content";
import { dayOf } from "@/lib/dates";
import { db } from "@/lib/db";
import { DAILY_GOAL_MINUTES, WEEKLY_GOAL_MISSIONS } from "@/lib/game/rules";
import { getCompletedMissions, getGame } from "@/lib/progress";

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET",
  // A widget that refreshes often gets the same answer for 5 minutes.
  "Cache-Control": "public, max-age=300",
};

/** Public and read-only: only counts for the iPhone widget, never login data. */
export async function GET() {
  await connection();
  const user = await db.user.findFirst({ select: { id: true } });
  if (!user) return Response.json({ error: "No user yet" }, { status: 404, headers: HEADERS });

  const today = dayOf();
  const [game, completed] = await Promise.all([getGame(user.id, today), getCompletedMissions(user.id)]);
  const next = getAllMissions().find((mission) => !completed.has(mission.slug));
  return Response.json(
    {
      date: today,
      goalMinutes: DAILY_GOAL_MINUTES,
      minutesToday: game.minutesToday,
      goalMet: game.goalMet,
      lessonsThisWeek: game.missionsThisWeek,
      weeklyGoal: WEEKLY_GOAL_MISSIONS,
      streak: game.streak,
      freezeAvailable: game.freezeAvailable,
      xp: game.xp,
      nextLesson: next
        ? { title: next.term.term, url: new URL(`/missoes/${next.slug}`, process.env.BETTER_AUTH_URL).href }
        : null,
    },
    { headers: HEADERS },
  );
}
