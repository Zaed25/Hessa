import type { LessonStatus } from "../lesson/types";
import type { Instant } from "../time/units";

export type TrialStatus =
  /** A minor asked for a home visit: it waits for the guardian before the teacher sees it (PRD §20). */
  | "awaiting_guardian"
  /** The guardian said no to that home visit. */
  | "guardian_declined"
  | "pending"
  | "countered"
  | "confirmed"
  | "declined"
  | "counter_declined"
  /** The asked time passed before the teacher answered (PRD §19.3). */
  | "expired"
  /** The teacher's offered time passed before the family picked it. */
  | "counter_expired"
  | "time_taken"
  | "withdrawn";

export type DeclineReason = "no_time" | "subject_mismatch" | "area_too_far" | "other";

export interface TrialRequest {
  id: string;
  studentId: string;
  teacherId: string;
  subjectId: string;
  offeringId: string;
  durationMin: number;
  sentAt: Instant;
  proposedStart: Instant;
  status: TrialStatus;
  /** The time the teacher offered instead: one, the rest is a phone call (PRD §19.3). */
  counterOptions: Instant[];
  counteredAt?: Instant;
  confirmedStart?: Instant;
  declineReason?: DeclineReason;
  message?: string;
  /** Status of the lesson once confirmed; decides whether the trial is used up. */
  lessonStatus?: LessonStatus;
  /**
   * Set when a request starts by waiting for the guardian (PRD §20) and cleared only by the
   * guardian's yes. While set, the teacher never sees it, whatever it closes as later.
   */
  heldForGuardian?: boolean;
}

/** Whether the teacher may see this request: it never waited for a guardian, or the guardian said yes. */
export const reachedTeacher = (request: Pick<TrialRequest, "heldForGuardian">): boolean => !request.heldForGuardian;

export const TRIAL_RULES = {
  remindTeacherAfterHours: 6,
  nudgeFamilyAfterHours: 24,
  maxCounterOptions: 1,
  maxOpenRequestsPerStudent: 5,
} as const;

export type TrialError =
  | "invalid_state"
  | "deadline_passed"
  | "no_options"
  | "too_many_options"
  | "duplicate_options"
  | "option_not_offered"
  | "too_many_open_requests";
