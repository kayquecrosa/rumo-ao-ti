/** The study day follows São Paulo time, wherever the server runs. */
const TIME_ZONE = "America/Sao_Paulo";

/** The moment the current day started in São Paulo. */
export function startOfToday(now = new Date()): Date {
  // en-CA formats dates as YYYY-MM-DD.
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
  // Brazil has had no daylight saving time since 2019, so the offset is fixed.
  return new Date(`${day}T00:00:00-03:00`);
}
