import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, dayOf, startOfToday, weekdayOf, weekStartOf } from "@/lib/dates";
import { computeGame, type History } from "@/lib/game/engine";
import { answerCard, pickCards, type CardState } from "@/lib/review/srs";

const MONDAY = "2027-01-04";
const day = (offset: number) => addDays(MONDAY, offset);
const empty: History = { studyDays: [], reviews: [], missions: [], projects: [] };

/** A history where the daily goal was met on the given days (0 is the first Monday). */
function studied(offsets: number[], extra: Partial<History> = {}): History {
  return {
    ...empty,
    studyDays: offsets.map((offset) => ({ day: day(offset), activeSeconds: 1800 })),
    reviews: offsets.map((offset) => ({ day: day(offset), total: 10, correct: 8, xp: 8 })),
    ...extra,
  };
}

test("days follow São Paulo time", () => {
  assert.equal(dayOf(new Date("2027-01-01T02:59:00Z")), "2026-12-31");
  assert.equal(dayOf(new Date("2027-01-01T03:00:00Z")), "2027-01-01");
  assert.equal(startOfToday(new Date("2027-01-01T02:59:00Z")).toISOString(), "2026-12-31T03:00:00.000Z");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(weekdayOf(MONDAY), 0);
  assert.equal(weekStartOf("2027-01-10"), MONDAY);
});

test("a new user starts at zero with nothing lost", () => {
  const game = computeGame(empty, day(2));
  assert.deepEqual([game.xp, game.streak, game.goalMet, game.freezeAvailable], [0, 0, false, true]);
});

test("the daily goal needs the minutes and the review", () => {
  const review = [{ day: day(0), total: 10, correct: 8, xp: 8 }];
  const at = (activeSeconds: number, reviews: History["reviews"]) =>
    computeGame({ ...empty, studyDays: [{ day: day(0), activeSeconds }], reviews }, day(0)).goalMet;
  assert.equal(at(1800, review), true);
  assert.equal(at(1799, review), false);
  assert.equal(at(1800, []), false);
  assert.equal(at(1800, [{ ...review[0], correct: 7 }]), false);
});

test("today is never a miss while there is still time", () => {
  const game = computeGame(studied([0, 1]), day(2));
  assert.equal(game.streak, 2);
  assert.equal(game.xp, 2 * (20 + 8));
  assert.equal(game.week[2].status, "today");
});

test("the first miss of the week uses the freeze, the second breaks the streak", () => {
  const frozen = computeGame(studied([0, 1]), day(3));
  assert.deepEqual([frozen.streak, frozen.freezeAvailable, frozen.xp], [2, false, 56]);
  const missed = computeGame(studied([0, 1]), day(4));
  assert.deepEqual([missed.streak, missed.xp], [0, 41]);
});

test("the freeze comes back on Monday and does not pile up", () => {
  const game = computeGame(studied([0, 1, 2, 3, 4, 5, 6]), day(9));
  // Monday used the new week's freeze, Tuesday had none left.
  assert.equal(game.freezeAvailable, false);
  assert.equal(game.streak, 0);
});

test("7 days in a row give the streak bonus", () => {
  const missions = [0, 1, 2].map((offset) => ({ day: day(offset), xp: 60 }));
  const game = computeGame(studied([0, 1, 2, 3, 4, 5, 6], { missions }), day(6));
  assert.equal(game.streak, 7);
  assert.equal(game.xp, 7 * 28 + 35 + 180 + 50);
});

test("the weekly goal pays once and a missed full week costs 30", () => {
  const all = Array.from({ length: 8 }, (_, index) => index);
  const missions = [0, 1, 2].map((offset) => ({ day: day(offset), xp: 0 }));
  const withGoal = computeGame(studied(all, { missions }), day(7)).xp;
  const without = computeGame(studied(all), day(7)).xp;
  assert.equal(withGoal - without, 80);
});

test("a first week that started late is not charged", () => {
  const game = computeGame(studied([3, 4, 5, 6, 7]), day(7));
  assert.equal(game.xp, 5 * 28);
});

test("an approved project gives 100 XP and covers the week", () => {
  const game = computeGame(studied([0], { projects: [{ day: day(0) }] }), day(0));
  assert.equal(game.weeklyGoalMet, true);
  assert.equal(game.xp, 28 + 100 + 50);
});

test("XP never goes below zero", () => {
  const game = computeGame({ ...empty, studyDays: [{ day: day(0), activeSeconds: 60 }] }, day(20));
  assert.equal(game.xp, 0);
});

test("XP earned before study time was counted is kept", () => {
  const history = { ...empty, missions: [{ day: day(-3), xp: 60 }], studyDays: [{ day: day(0), activeSeconds: 60 }] };
  assert.equal(computeGame(history, day(0)).xp, 60);
});

test("a right answer spaces the card, a wrong one resets it", () => {
  const first = answerCard(undefined, true, day(0))!;
  assert.deepEqual(first, { box: 1, dueDay: day(2), lastReviewedDay: day(0) });
  assert.equal(answerCard(first, true, day(0)), null);
  assert.deepEqual(answerCard(first, true, day(1)), { ...first, lastReviewedDay: day(1) });
  assert.deepEqual(answerCard(first, true, day(2)), { box: 2, dueDay: day(6), lastReviewedDay: day(2) });
  assert.deepEqual(answerCard(first, false, day(2)), { box: 0, dueDay: day(3), lastReviewedDay: day(2) });
  assert.equal(answerCard({ box: 6, dueDay: day(0), lastReviewedDay: day(-60) }, true, day(0))!.box, 6);
});

test("overdue cards come first, at most 10 per session", () => {
  const card = (dueDay: string): CardState => ({ box: 1, dueDay, lastReviewedDay: day(-9) });
  const cards = new Map([["later", card(day(5))], ["overdue", card(day(-2))]]);
  assert.deepEqual(pickCards(["later", "new", "overdue"], cards, day(0)), ["overdue", "new", "later"]);
  assert.equal(pickCards(Array.from({ length: 30 }, (_, i) => `c${i}`), new Map(), day(0)).length, 10);
});
