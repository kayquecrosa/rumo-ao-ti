import "server-only";
import { sendNotification, WebPushError } from "web-push";
import { db } from "@/lib/db";
import type { Message } from "./reminders";

/** Only the real push services. The server must never be told to call any other address (SSRF). */
const PUSH_HOSTS = ["push.apple.com", "fcm.googleapis.com", "push.services.mozilla.com", "notify.windows.com"];

export function isPushEndpoint(value: string): boolean {
  const url = URL.canParse(value) ? new URL(value) : null;
  return (
    url?.protocol === "https:" && PUSH_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))
  );
}

/** The VAPID keys prove to the push service that the message comes from this app. */
function vapidDetails() {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, BETTER_AUTH_URL: subject } = process.env;
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

/** Sends to every device of the user and returns how many accepted it. */
export async function sendPush(userId: string, message: Message): Promise<number> {
  const vapid = vapidDetails();
  if (!vapid) throw new Error("VAPID keys are not configured");
  const devices = await db.pushDevice.findMany({ where: { userId } });
  const results = await Promise.all(
    devices.map(async ({ endpoint, p256dh, auth }) => {
      try {
        await sendNotification(
          { endpoint, keys: { p256dh, auth } },
          JSON.stringify({ ...message, url: "/dashboard" }),
          // After an hour the reminder is useless, so it is dropped.
          { vapidDetails: vapid, TTL: 3600, urgency: "high", timeout: 10_000 },
        );
        return true;
      } catch (error) {
        const gone = error instanceof WebPushError && (error.statusCode === 404 || error.statusCode === 410);
        // The app was removed or the permission was taken back.
        if (gone) await db.pushDevice.deleteMany({ where: { endpoint } });
        else console.error("Push failed:", error instanceof Error ? error.message : error);
        return false;
      }
    }),
  );
  return results.filter(Boolean).length;
}
