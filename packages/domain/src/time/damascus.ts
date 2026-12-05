import { DAY_MS, MINUTE_MS, type Instant } from "./units";

/*
 * Syria abolished daylight saving in October 2022 and stays on UTC+3 all year,
 * so a fixed offset is exact and avoids shipping timezone data to cheap phones.
 */
const DAMASCUS_OFFSET_MS = 3 * 60 * MINUTE_MS;

/** A calendar date in Damascus, "YYYY-MM-DD". */
export type LocalDate = string;

/** 0 = Sunday … 6 = Saturday, same as Date.getUTCDay(). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface LocalParts {
  date: LocalDate;
  weekday: Weekday;
  minuteOfDay: number;
}

export function toLocal(instant: Instant): LocalParts {
  const shifted = new Date(instant + DAMASCUS_OFFSET_MS);
  return {
    date: shifted.toISOString().slice(0, 10),
    weekday: shifted.getUTCDay() as Weekday,
    minuteOfDay: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

export function fromLocal(date: LocalDate, minuteOfDay: number): Instant {
  return Date.parse(`${date}T00:00:00Z`) - DAMASCUS_OFFSET_MS + minuteOfDay * MINUTE_MS;
}

export function addDays(date: LocalDate, days: number): LocalDate {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export function weekdayOf(date: LocalDate): Weekday {
  return new Date(`${date}T00:00:00Z`).getUTCDay() as Weekday;
}
