import { z } from "zod";
import { addActiveSeconds } from "@/lib/progress";
import { getUser } from "@/lib/session";

const bodySchema = z.object({ seconds: z.number().int().min(1).max(120) });

/** Receives active study time from the browser. See ActivityTracker. */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401 });
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });
  await addActiveSeconds(user.id, body.data.seconds);
  return new Response(null, { status: 204 });
}
