import { err, ok, type Result } from "../shared/result";
import { DAY_MS, type Instant } from "../time/units";
import type { LessonStatus } from "./types";

/** Statuses that still hold the teacher's and the child's time. Cancelled lessons free it. */
export function holdsTime(status: LessonStatus): boolean {
  return status === "scheduled" || status === "done" || status === "student_absent";
}

/** The lesson time has passed and nobody recorded it: no charge until someone does (PRD 16.5). */
export function isAwaitingRecord(lesson: { status: LessonStatus; end: Instant }, now: Instant): boolean {
  return lesson.status === "scheduled" && lesson.end <= now;
}

export type RecordError = "already_recorded" | "not_started";

/**
 * A lesson is recorded once (a repeat tap or retry must never charge twice). Before it starts
 * the teacher can only apologise; after it, any outcome (PRD H-T5).
 */
export function canRecord(input: {
  lesson: { status: LessonStatus; start: Instant };
  status: LessonStatus;
  now: Instant;
}): Result<true, RecordError> {
  if (input.lesson.status !== "scheduled") return err("already_recorded");
  if (input.status !== "teacher_cancelled" && input.lesson.start > input.now) return err("not_started");
  return ok(true);
}

/** Distinct students with an upcoming plan lesson inside the horizon: the free-tier count (PRD 17.3). */
export function countActivePlanStudents(input: {
  lessons: { studentId: string; status: LessonStatus; start: Instant; fromPlan: boolean }[];
  now: Instant;
  horizonDays: number;
}): number {
  const horizon = input.now + input.horizonDays * DAY_MS;
  const active = input.lessons.filter(
    (l) => l.fromPlan && l.status === "scheduled" && l.start >= input.now && l.start <= horizon,
  );
  return new Set(active.map((l) => l.studentId)).size;
}
