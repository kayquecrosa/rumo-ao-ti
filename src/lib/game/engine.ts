import { addDays, weekdayOf, weekStartOf, type DayKey } from "@/lib/dates";
import { DAILY_GOAL_MINUTES, GAME_XP, REVIEW_PASS_RATIO, WEEKLY_GOAL_MISSIONS } from "./rules";

/** What really happened, straight from the database. */
export type History = {
  studyDays: { day: DayKey; activeSeconds: number }[];
  reviews: { day: DayKey; total: number; correct: number; xp: number }[];
  missions: { day: DayKey; xp: number }[];
  /** The day each project was first approved. */
  projects: { day: DayKey }[];
};

export type DayStatus = "met" | "frozen" | "missed" | "today" | "future" | "none";

export type GameState = {
  today: DayKey;
  minutesToday: number;
  reviewPassed: boolean;
  goalMet: boolean;
  streak: number;
  freezeAvailable: boolean;
  xp: number;
  missionsThisWeek: number;
  projectThisWeek: boolean;
  weeklyGoalMet: boolean;
  /** Monday to Sunday of the current week. */
  week: { day: DayKey; status: DayStatus }[];
};

/**
 * Replays the history day by day and works out streak, freeze and XP.
 * Nothing here is stored, so there is no nightly job to run (and to pay for),
 * and a fixed rule also fixes the past.
 */
export function computeGame(history: History, today: DayKey): GameState {
  const seconds = new Map(history.studyDays.map((row) => [row.day, row.activeSeconds]));
  const passedReviews = new Set(
    history.reviews.filter((row) => row.total > 0 && row.correct / row.total >= REVIEW_PASS_RATIO).map((row) => row.day),
  );
  const earned = new Map<DayKey, number>();
  const missionsPerWeek = new Map<DayKey, number>();
  const projectWeeks = new Set<DayKey>();
  const earn = (day: DayKey, xp: number) => earned.set(day, (earned.get(day) ?? 0) + xp);

  for (const review of history.reviews) earn(review.day, review.xp);
  for (const mission of history.missions) {
    earn(mission.day, mission.xp);
    const week = weekStartOf(mission.day);
    missionsPerWeek.set(week, (missionsPerWeek.get(week) ?? 0) + 1);
  }
  for (const project of history.projects) {
    earn(project.day, GAME_XP.project);
    projectWeeks.add(weekStartOf(project.day));
  }

  const minutesOn = (day: DayKey) => Math.floor((seconds.get(day) ?? 0) / 60);
  const metOn = (day: DayKey) => minutesOn(day) >= DAILY_GOAL_MINUTES && passedReviews.has(day);
  // In a project week, an approved project replaces the missions.
  const weekMet = (week: DayKey) =>
    (missionsPerWeek.get(week) ?? 0) >= WEEKLY_GOAL_MISSIONS || projectWeeks.has(week);

  // Penalties only start once study time is being counted.
  const firstDay = [...seconds.keys()].filter((day) => day <= today).sort()[0] ?? today;
  let xp = 0;
  for (const [day, amount] of earned) if (day < firstDay) xp += amount;

  let streak = 0;
  const frozenWeeks = new Set<DayKey>();
  const statuses = new Map<DayKey, DayStatus>();

  for (let day = firstDay; day <= today; day = addDays(day, 1)) {
    const week = weekStartOf(day);
    xp += earned.get(day) ?? 0;

    if (metOn(day)) {
      statuses.set(day, "met");
      streak += 1;
      xp += GAME_XP.dailyGoal;
      if (streak % 7 === 0) xp += GAME_XP.streakWeek;
    } else if (day === today) {
      statuses.set(day, "today"); // Still time.
    } else if (day === firstDay) {
      statuses.set(day, "none"); // The first day is a free trial.
    } else if (!frozenWeeks.has(week)) {
      frozenWeeks.add(week);
      statuses.set(day, "frozen"); // The streak is kept, and no XP is lost.
    } else {
      statuses.set(day, "missed");
      streak = 0;
      xp = Math.max(0, xp + GAME_XP.missedDay);
    }

    const isSunday = weekdayOf(day) === 6;
    if ((isSunday || day === today) && weekMet(week)) xp += GAME_XP.weeklyGoal;
    // A week that started before the first day was not a full week, so it is not charged.
    else if (isSunday && day < today && week >= firstDay) xp = Math.max(0, xp + GAME_XP.missedWeek);
  }

  const thisWeek = weekStartOf(today);
  return {
    today,
    minutesToday: minutesOn(today),
    reviewPassed: passedReviews.has(today),
    goalMet: metOn(today),
    streak,
    freezeAvailable: !frozenWeeks.has(thisWeek),
    xp,
    missionsThisWeek: missionsPerWeek.get(thisWeek) ?? 0,
    projectThisWeek: projectWeeks.has(thisWeek),
    weeklyGoalMet: weekMet(thisWeek),
    week: Array.from({ length: 7 }, (_, index) => {
      const day = addDays(thisWeek, index);
      return { day, status: day > today ? "future" : (statuses.get(day) ?? "none") };
    }),
  };
}
