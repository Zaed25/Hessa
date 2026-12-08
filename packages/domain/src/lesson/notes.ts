import { DAY_MS, type Instant } from "../time/units";
import type { LessonStatus } from "./types";

/** A note is about what was taught, so it exists only for a lesson that happened (PRD H-F7). */
export function canWriteNote(status: LessonStatus): boolean {
  return status === "done";
}

/** How far back the teacher is nudged for missing notes. */
export const NOTE_NUDGE_DAYS = 7;

/**
 * Lessons that happened in the last week and still have no note. Notes after 70% of lessons
 * is a launch metric (PRD 13), so the teacher's day lists these.
 */
export function lessonsNeedingNote<T extends { id: string; status: LessonStatus; end: Instant }>(input: {
  lessons: T[];
  notedLessonIds: Set<string>;
  now: Instant;
}): T[] {
  const since = input.now - NOTE_NUDGE_DAYS * DAY_MS;
  return input.lessons.filter((l) => canWriteNote(l.status) && l.end >= since && l.end <= input.now && !input.notedLessonIds.has(l.id));
}
