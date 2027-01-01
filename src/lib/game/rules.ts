/** Every number of the game lives here, so a rule changes in one place. */
export const DAILY_GOAL_MINUTES = 30;
export const REVIEW_PASS_RATIO = 0.8;
export const WEEKLY_GOAL_MISSIONS = 3;

export const GAME_XP = {
  dailyGoal: 20,
  /** Every 7 days in a row: 5 XP for each of those days. */
  streakWeek: 35,
  missedDay: -15,
  weeklyGoal: 50,
  missedWeek: -30,
  project: 100,
};
