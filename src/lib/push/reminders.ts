import type { GameState } from "@/lib/game/engine";
import { DAILY_GOAL_MINUTES } from "@/lib/game/rules";
import { TIME_ZONE } from "@/lib/dates";

/** Reminder times, in minutes after midnight in São Paulo. */
const SLOTS = { first: 20 * 60, second: 21 * 60 + 30, last: 23 * 60 };
/** Scheduled jobs can start a little late. */
const TOLERANCE_MINUTES = 25;

export type Slot = keyof typeof SLOTS;

/** Which reminder is due now, if any. */
export function slotAt(now: Date): Slot | null {
  const [hour, minute] = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" })
    .format(now)
    .split(":")
    .map(Number);
  const time = hour * 60 + minute;
  const found = Object.entries(SLOTS).find(([, start]) => time >= start && time < start + TOLERANCE_MINUTES);
  return found ? (found[0] as Slot) : null;
}

export type Message = { title: string; body: string };

const days = (count: number) => `${count} ${count === 1 ? "dia" : "dias"}`;

/** The text of a reminder, or null when today's goal is already met. */
export function reminderFor(slot: Slot, game: GameState): Message | null {
  if (game.goalMet) return null;
  const minutesLeft = Math.max(0, DAILY_GOAL_MINUTES - game.minutesToday);
  const left = [minutesLeft > 0 && `${minutesLeft} min`, !game.reviewPassed && "a revisão"].filter(Boolean).join(" e ");

  if (slot === "first") {
    return {
      title: "Hora de estudar",
      body: game.streak > 0 ? `Falta ${left} hoje. Sua sequência é de ${days(game.streak)}.` : `Falta ${left} para começar uma sequência.`,
    };
  }
  if (slot === "second") return { title: "Ainda dá tempo", body: `Falta ${left} para a meta de hoje.` };
  return {
    title: "Última hora do dia",
    body:
      game.streak > 0 && !game.freezeAvailable
        ? `Sua sequência de ${days(game.streak)} acaba em 1 hora. Falta ${left}.`
        : `Falta ${left} para fechar a meta de hoje.`,
  };
}
