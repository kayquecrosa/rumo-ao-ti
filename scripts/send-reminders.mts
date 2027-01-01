/**
 * Sends the daily study reminder, only when today's goal is not met yet.
 * Runs as a separate Railway cron service: it starts, reads the database,
 * sends and exits, so the web app stays asleep.
 * Usage: npm run reminders
 */
import { db } from "../src/lib/db";
import { getGame } from "../src/lib/progress";
import { reminderFor, slotAt } from "../src/lib/push/reminders";
import { sendPush } from "../src/lib/push/send";

const slot = slotAt(new Date());
try {
  if (!slot) {
    console.log("No reminder due now.");
  } else {
    const users = await db.user.findMany({ where: { pushDevices: { some: {} } }, select: { id: true } });
    if (users.length === 0) console.log("No device has reminders on.");
    for (const { id } of users) {
      const message = reminderFor(slot, await getGame(id));
      if (!message) console.log("Goal already met. Nothing to send.");
      else console.log(`Reminder "${slot}" accepted by ${await sendPush(id, message)} device(s).`);
    }
  }
} catch (error) {
  console.error("Reminders failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
