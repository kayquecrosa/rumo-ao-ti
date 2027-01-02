import { z } from "zod";
import { getMission } from "@/lib/content";
import { positionSchema } from "@/lib/mission-position";
import { savePosition } from "@/lib/progress";
import { getUser } from "@/lib/session";

const bodySchema = positionSchema.extend({ slug: z.string().max(100) });

/** Receives where the learner is in a mission. See useSavePosition. */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401 });
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success || !getMission(body.data.slug)) return new Response(null, { status: 400 });
  const { slug, ...position } = body.data;
  await savePosition(user.id, slug, position);
  return new Response(null, { status: 204 });
}
