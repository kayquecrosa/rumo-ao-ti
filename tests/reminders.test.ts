import assert from "node:assert/strict";
import { test } from "node:test";
import { computeGame } from "@/lib/game/engine";
import { reminderFor, slotAt } from "@/lib/push/reminders";

const at = (time: string) => slotAt(new Date(`2027-01-04T${time}:00-03:00`));

test("reminders are due at 20:00, 21:30 and 23:00 in São Paulo", () => {
  assert.deepEqual(["20:00", "20:24", "21:31", "23:10"].map(at), ["first", "first", "second", "last"]);
  assert.deepEqual(["19:59", "20:30", "21:00", "22:30", "23:30", "00:00"].map(at), Array(6).fill(null));
});

test("no reminder once the goal is met, and the text says what is missing", () => {
  const today = "2027-01-04";
  const studyDays = [{ day: today, activeSeconds: 1800 }];
  const done = computeGame({ studyDays, missions: [], projects: [], reviews: [{ day: today, total: 1, correct: 1, xp: 1 }] }, today);
  assert.equal(reminderFor("first", done), null);
  const half = computeGame({ studyDays, missions: [], projects: [], reviews: [] }, today);
  assert.equal(reminderFor("second", half)?.body, "Falta a revisão para a meta de hoje.");
});
