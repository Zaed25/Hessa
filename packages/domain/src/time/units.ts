/** Epoch milliseconds (UTC). Every stored time is an Instant. */
export type Instant = number;

export const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;
export const MINUTES_PER_DAY = 24 * 60;

export interface Interval {
  start: Instant;
  end: Instant;
}

/** Half-open intervals: a lesson ending at 17:00 does not overlap one starting at 17:00. */
export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

export function widen(interval: Interval, marginMin: number): Interval {
  const margin = marginMin * MINUTE_MS;
  return { start: interval.start - margin, end: interval.end + margin };
}
