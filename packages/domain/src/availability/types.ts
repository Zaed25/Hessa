import type { Instant, Interval } from "../time/units";
import type { LocalDate, Weekday } from "../time/damascus";

/** A recurring weekly window, in minutes from local midnight. */
export interface WeeklyWindow {
  weekday: Weekday;
  startMin: number;
  endMin: number;
}

/** Blocks time on one date. No start/end means the whole day. */
export interface ScheduleException {
  date: LocalDate;
  startMin?: number;
  endMin?: number;
}

export interface TeacherSchedule {
  windows: WeeklyWindow[];
  exceptions: ScheduleException[];
  /** Break kept before and after every confirmed lesson (travel, rest). */
  gapMin: number;
  maxLessonsPerDay?: number;
}

export interface SlotQuery {
  schedule: TeacherSchedule;
  /** Confirmed lessons of the teacher. Pending requests never hold time (PRD 16.2). */
  teacherLessons: Interval[];
  /** Confirmed lessons of the same child, with any teacher. */
  studentLessons: Interval[];
  durationMin: number;
  now: Instant;
}
