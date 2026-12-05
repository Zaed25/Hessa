export type LessonStatus =
  | "scheduled"
  | "done"
  | "student_absent"
  | "teacher_cancelled"
  /** Cancelled by the family 24h or more before the start: no fee. */
  | "cancelled"
  /** Cancelled by the family less than 24h before the start: fee by policy. */
  | "cancelled_late";

/** The teacher picks one; shown to families before booking (PRD 16.5). */
export type CancellationPolicy = "none" | "half" | "full";

export const DEFAULT_CANCELLATION_POLICY: CancellationPolicy = "half";
export const LATE_CANCELLATION_WINDOW_HOURS = 24;
