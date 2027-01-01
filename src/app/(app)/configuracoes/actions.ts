"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { isPushEndpoint, sendPush } from "@/lib/push/send";
import { getUser } from "@/lib/session";

const deviceSchema = z.object({
  endpoint: z.string().max(1000).refine(isPushEndpoint),
  p256dh: z.string().min(1).max(200),
  auth: z.string().min(1).max(100),
});

export async function saveDevice(input: z.input<typeof deviceSchema>): Promise<boolean> {
  const user = await getUser();
  const device = deviceSchema.safeParse(input);
  if (!user || !device.success) return false;
  const { endpoint, ...keys } = device.data;
  await db.pushDevice.upsert({
    where: { endpoint },
    create: { endpoint, userId: user.id, ...keys },
    update: { userId: user.id, ...keys },
  });
  return true;
}

export async function removeDevice(endpoint: string): Promise<void> {
  const user = await getUser();
  if (user) await db.pushDevice.deleteMany({ where: { userId: user.id, endpoint: z.string().parse(endpoint) } });
}

/** Returns true when at least one device accepted the message. */
export async function sendTest(): Promise<boolean> {
  const user = await getUser();
  if (!user) return false;
  return (await sendPush(user.id, { title: "Lembretes ligados", body: "É assim que eu vou te avisar." })) > 0;
}
