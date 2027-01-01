/** The study day follows São Paulo time, wherever the server runs. */
export const TIME_ZONE = "America/Sao_Paulo";

/** A calendar day as YYYY-MM-DD. Days in this shape sort and compare as plain text. */
export type DayKey = string;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The day in São Paulo at a given moment. */
export function dayOf(date = new Date()): DayKey {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date);
}

/** The moment the current day started in São Paulo. */
export function startOfToday(now = new Date()): Date {
  // Brazil has had no daylight saving time since 2019, so the offset is fixed.
  return new Date(`${dayOf(now)}T00:00:00-03:00`);
}

export function addDays(day: DayKey, amount: number): DayKey {
  return new Date(Date.parse(`${day}T00:00:00Z`) + amount * DAY_MS).toISOString().slice(0, 10);
}

/** 0 is Monday and 6 is Sunday. */
export function weekdayOf(day: DayKey): number {
  return (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/** The Monday of the week a day belongs to. */
export function weekStartOf(day: DayKey): DayKey {
  return addDays(day, -weekdayOf(day));
}
