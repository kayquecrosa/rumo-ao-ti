import { addDays, type DayKey } from "@/lib/dates";

/**
 * Spaced repetition with Leitner boxes: each right answer moves the card up
 * one box, and it comes back after a longer break. A wrong answer sends it
 * back to the start, and it returns tomorrow.
 */
export const BOX_DAYS = [1, 2, 4, 7, 15, 30, 60];
export const REVIEW_SIZE = 10;

export type CardState = { box: number; dueDay: DayKey; lastReviewedDay: DayKey };

/** The card after one answer. Returns null when nothing should change. */
export function answerCard(card: CardState | undefined, correct: boolean, today: DayKey): CardState | null {
  // Only the first answer of the day counts, so repeating a review cannot rush the schedule.
  if (card?.lastReviewedDay === today) return null;
  if (!correct) return { box: 0, dueDay: addDays(today, BOX_DAYS[0]), lastReviewedDay: today };
  // Right answer on a card that was not due yet: extra practice, same schedule.
  if (card && card.dueDay > today) return { ...card, lastReviewedDay: today };
  const box = card ? Math.min(card.box + 1, BOX_DAYS.length - 1) : 1;
  return { box, dueDay: addDays(today, BOX_DAYS[box]), lastReviewedDay: today };
}

/** Picks the cards of a session: the most overdue first, new terms count as due today. */
export function pickCards(slugs: string[], cards: Map<string, CardState>, today: DayKey): string[] {
  const due = (slug: string) => cards.get(slug)?.dueDay ?? today;
  return [...slugs].sort((a, b) => due(a).localeCompare(due(b))).slice(0, REVIEW_SIZE);
}
