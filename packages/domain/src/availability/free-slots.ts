import { addDays, fromLocal, toLocal, weekdayOf, type LocalDate } from "../time/damascus";
import { DAY_MS, HOUR_MS, MINUTE_MS, MINUTES_PER_DAY, overlaps, widen, type Instant, type Interval } from "../time/units";
import { AVAILABILITY_RULES } from "./rules";
import type { ScheduleException, SlotQuery } from "./types";

/** Every start time a family can request, in order (PRD 16.2). */
export function computeFreeSlots(query: SlotQuery): Instant[] {
  const firstDate = toLocal(query.now).date;
  const slots: Instant[] = [];
  for (let day = 0; day <= AVAILABILITY_RULES.horizonDays; day++) {
    slots.push(...slotsForDate(query, addDays(firstDate, day)));
  }
  return slots;
}

export function firstFreeSlot(query: SlotQuery): Instant | undefined {
  return computeFreeSlots(query)[0];
}

/** Re-check used when the teacher accepts, because the gap is not a database constraint. */
export function isSlotFree(query: SlotQuery, start: Instant): boolean {
  return slotsForDate(query, toLocal(start).date).includes(start);
}

function slotsForDate(query: SlotQuery, date: LocalDate): Instant[] {
  if (isDayFull(query, date)) return [];
  const weekday = weekdayOf(date);
  const starts: Instant[] = [];
  for (const window of query.schedule.windows.filter((w) => w.weekday === weekday)) {
    const lastStart = window.endMin - query.durationMin;
    for (let minute = alignUp(window.startMin); minute <= lastStart; minute += AVAILABILITY_RULES.slotStepMin) {
      const start = fromLocal(date, minute);
      if (isBookable(query, start)) starts.push(start);
    }
  }
  return starts;
}

/** Starts sit on the clock's 15-minute grid even if a window starts at 16:10 (PRD 16.1). */
function alignUp(minute: number): number {
  const step = AVAILABILITY_RULES.slotStepMin;
  return Math.ceil(minute / step) * step;
}

function isDayFull(query: SlotQuery, date: LocalDate): boolean {
  const max = query.schedule.maxLessonsPerDay;
  if (max === undefined) return false;
  return query.teacherLessons.filter((lesson) => toLocal(lesson.start).date === date).length >= max;
}

function isBookable(query: SlotQuery, start: Instant): boolean {
  const slot: Interval = { start, end: start + query.durationMin * MINUTE_MS };
  return (
    isInsideBookingWindow(query.now, start) &&
    !query.schedule.exceptions.some((exception) => overlaps(slot, exceptionInterval(exception))) &&
    !query.teacherLessons.some((lesson) => overlaps(slot, widen(lesson, query.schedule.gapMin))) &&
    !query.studentLessons.some((lesson) => overlaps(slot, lesson))
  );
}

function isInsideBookingWindow(now: Instant, start: Instant): boolean {
  const earliest = now + AVAILABILITY_RULES.minNoticeHours * HOUR_MS;
  const latest = now + AVAILABILITY_RULES.horizonDays * DAY_MS;
  return start >= earliest && start <= latest;
}

export function exceptionInterval(exception: ScheduleException): Interval {
  return {
    start: fromLocal(exception.date, exception.startMin ?? 0),
    end: fromLocal(exception.date, exception.endMin ?? MINUTES_PER_DAY),
  };
}
