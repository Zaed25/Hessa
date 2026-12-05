import { fromLocal } from "../time/damascus";
import { MINUTE_MS, type Instant, type Interval } from "../time/units";

/** Damascus wall-clock time, e.g. at("2026-12-12", "17:00"). */
export function at(date: string, time: string): Instant {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return fromLocal(date, hours * 60 + minutes);
}

export function lesson(date: string, from: string, durationMin: number): Interval {
  const start = at(date, from);
  return { start, end: start + durationMin * MINUTE_MS };
}

export const hhmm = (instant: Instant): string =>
  new Date(instant + 3 * 60 * MINUTE_MS).toISOString().slice(11, 16);
