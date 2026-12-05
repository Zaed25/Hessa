import type { LessonStatus } from "../lesson/types";
import type { Instant } from "../time/units";

export type TrialStatus =
  | "pending"
  | "countered"
  | "confirmed"
  | "declined"
  | "counter_declined"
  /** The teacher did not answer in time; counts against response time (PRD 16.3). */
  | "expired"
  /** The family did not pick one of the offered times in time. */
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
  /** Times the teacher offered instead (1–3). */
  counterOptions: Instant[];
  counteredAt?: Instant;
  confirmedStart?: Instant;
  declineReason?: DeclineReason;
  message?: string;
  /** Status of the lesson once confirmed; decides whether the trial is used up. */
  lessonStatus?: LessonStatus;
}

export const TRIAL_RULES = {
  responseWindowHours: 12,
  /** The teacher must answer at least this long before the lesson. */
  responseCutoffBeforeLessonHours: 2,
  maxCounterOptions: 3,
  maxOpenRequestsPerStudent: 5,
} as const;

export type TrialError =
  | "invalid_state"
  | "deadline_passed"
  | "no_options"
  | "too_many_options"
  | "duplicate_options"
  | "option_not_offered"
  | "trial_already_used"
  | "too_many_open_requests";
