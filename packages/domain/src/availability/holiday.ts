import { err, ok, type Result } from "../shared/result";
import { toLocal } from "../time/damascus";
import { HOUR_MS, MINUTE_MS, MINUTES_PER_DAY, overlaps, type Instant, type Interval } from "../time/units";
import { exceptionInterval } from "./free-slots";
import type { ScheduleException, WeeklyWindow } from "./types";

/*
 * "أوقاتي" (T4, PRD §16.11): a day off cancels the lessons on it, with no fee for the family,
 * and each family is told. Notice of 48 hours or more is not held against the teacher.
 */

export const HOLIDAY_RULES = { fairNoticeHours: 48 } as const;

export type HolidayError = "date_past" | "hours_invalid" | "already_off";

/** A day off from today on, whole or part of the day. */
export function validateHoliday(input: { exception: ScheduleException; existing: ScheduleException[]; now: Instant }): Result<ScheduleException, HolidayError> {
  const { exception: ex } = input;
  if (ex.date < toLocal(input.now).date) return err("date_past");
  const start = ex.startMin ?? 0;
  const end = ex.endMin ?? MINUTES_PER_DAY;
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > MINUTES_PER_DAY || end <= start) return err("hours_invalid");
  const clash = input.existing.some((e) => e.date === ex.date && overlaps(exceptionInterval(e), exceptionInterval(ex)));
  return clash ? err("already_off") : ok(ex);
}

interface LessonLike extends Interval {
  id: string;
  status: string;
}

/** Booked lessons the day off would cancel: still scheduled and not yet started. */
export function lessonsHitByHoliday<T extends LessonLike>(input: { exception: ScheduleException; lessons: T[]; now: Instant }): T[] {
  const off = exceptionInterval(input.exception);
  return input.lessons.filter((l) => l.status === "scheduled" && l.start > input.now && overlaps(l, off));
}

/** Less than 48 hours' notice counts against the teacher's commitment score (H-P1). */
export const isLateNotice = (input: { lessonStart: Instant; now: Instant }): boolean =>
  input.lessonStart - input.now < HOLIDAY_RULES.fairNoticeHours * HOUR_MS;

/** Whether a plan date falls on a day off, so the nightly job doesn't book it again. */
export const isOnHoliday = (input: { lesson: Interval; exceptions: ScheduleException[] }): boolean =>
  input.exceptions.some((e) => overlaps(input.lesson, exceptionInterval(e)));

/**
 * After the weekly hours change, booked lessons stay; those now outside the hours are listed
 * so the teacher can sort them out with the family (PRD §16.11).
 */
export function lessonsOutsideHours<T extends LessonLike>(input: { windows: WeeklyWindow[]; lessons: T[]; now: Instant }): T[] {
  return input.lessons.filter((l) => {
    if (l.status !== "scheduled" || l.start <= input.now) return false;
    const local = toLocal(l.start);
    const endMin = local.minuteOfDay + Math.round((l.end - l.start) / MINUTE_MS);
    return !input.windows.some((w) => w.weekday === local.weekday && w.startMin <= local.minuteOfDay && endMin <= w.endMin);
  });
}
