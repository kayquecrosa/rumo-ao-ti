import "server-only";
import { db } from "@/lib/db";

/** Slugs of the missions the user has completed. */
export async function getCompletedMissions(userId: string): Promise<Set<string>> {
  const rows = await db.missionCompletion.findMany({ where: { userId }, select: { missionSlug: true } });
  return new Set(rows.map((row) => row.missionSlug));
}
