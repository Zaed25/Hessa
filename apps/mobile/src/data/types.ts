import type { CancellationPolicy, Instant, LedgerEntry, LessonMode, LessonStatus, LocalDate, Plan, TeacherSchedule, TrialRequest } from "@hessa/domain";

export type Mode = LessonMode;

export interface Named {
  id: string;
  name: string;
}

export interface Teacher {
  id: string;
  name: string;
  gender: "male" | "female";
  bio: string;
  yearsExp: number;
  verifiedIdentity: boolean;
  verifiedDegree: boolean;
  homeAreaId: string;
  serviceAreaIds: string[];
  schedule: TeacherSchedule;
  policy: CancellationPolicy;
  tier: "free" | "pro";
  ratingSum: number;
  ratingCount: number;
  /** Shown to a family only after a lesson is agreed (PRD §19.6). */
  phone: string;
}

export interface Offering {
  id: string;
  teacherId: string;
  subjectId: string;
  gradeIds: string[];
  modes: Mode[];
  price: number;
  durationMin: number;
  trialPrice: number;
  trialDurationMin: number;
  /** Paused by the teacher: out of search and new requests; plans carry on (T9). */
  paused?: boolean;
}

export interface Student {
  id: string;
  guardianId: string;
  /** The guardian's number, shown to the teacher after a lesson is agreed. A child's own number is never asked for. */
  guardianPhone: string;
  name: string;
  gradeId: string;
  areaId: string;
  notes?: string;
  /** Archived by the family (G2): out of ولادي and search, nothing deleted. */
  archived?: boolean;
  /**
   * A student with an account of their own (PRD §20): their sign-in number, never shown to a teacher.
   * TODO(backend): strip this field from every payload a teacher receives.
   */
  phone?: string;
  /** Students with an account: the age band is worked out from it each time. */
  birthDate?: LocalDate;
}

/** A student asks a guardian to link (PRD §20); the guardian confirms on ولادي. */
export interface GuardianLink {
  code: string;
  studentId: string;
  guardianPhone: string;
  createdAt: Instant;
  joinedAt?: Instant;
}

export interface Lesson {
  id: string;
  teacherId: string;
  studentId: string;
  offeringId: string;
  mode: Mode;
  start: Instant;
  end: Instant;
  status: LessonStatus;
  price: number;
  isTrial: boolean;
  /** True for lessons from an active weekly plan; drives the free-tier limit. */
  fromPlan: boolean;
  planId?: string;
  /** Cancelled for the teacher's day off: no fee, and the family sees why (T4). */
  holiday?: { lateNotice: boolean };
}

/** The teacher's last price change, shown to the family until it starts (PRD §19.3: told, not asked). */
export interface PriceNotice {
  price: number;
  effectiveFrom: LocalDate;
  at: Instant;
  /** Booked lessons whose price changed. */
  count: number;
}

export interface PlanRecord extends Plan {
  id: string;
  teacherId: string;
  studentId: string;
  offeringId: string;
  mode: LessonMode;
  notice?: PriceNotice;
  /** Days a lesson could not be created because of a clash; both sides see them (PRD 16.4). */
  skipped: LocalDate[];
}

/** A trial request plus what the app needs to show it. */
export interface TrialRequestRecord extends TrialRequest {
  mode: Mode;
  /** The trial price when it was sent: a later price change never moves it (T9). */
  trialPrice?: number;
}

export interface Charge {
  lessonId: string;
  amount: number;
}

export interface Guardian {
  id: string;
  name: string;
  areaId: string;
  /** The mobile number the guardian signs in with (SMS on the server). */
  phone: string;
}

/**
 * "ضيف طالب" (PRD §19.4): a student the teacher already teaches, waiting for the guardian
 * to open the link and confirm the child. `code` is the link's last part.
 */
export interface Invite {
  code: string;
  teacherId: string;
  studentId: string;
  offeringId: string;
  mode: Mode;
  guardianPhone: string;
  createdAt: Instant;
  joinedAt?: Instant;
}

export type Role = "guardian" | "teacher" | "student";

export interface Session {
  role: Role;
  userId: string;
}

/** One ledger line between a teacher and a student (PRD 16.6). */
export interface LedgerRecord extends LedgerEntry {
  teacherId: string;
  studentId: string;
}

export type NoteRating = "excellent" | "good" | "needs_work";

/** The teacher's short note after a lesson; the family sees it (PRD H-F7). */
export interface ProgressNote {
  id: string;
  lessonId: string;
  teacherId: string;
  studentId: string;
  covered: string;
  homework: string;
  /** Only when the teacher chose one; the assistant never rates (PRD §22.7). */
  rating?: NoteRating;
  at: Instant;
}

/** A rating (round 5c): stars and a comment only (PRD §21). `by` is the account that wrote it, never shown. */
export interface Review {
  id: string;
  teacherId: string;
  by: string;
  stars: number;
  comment: string;
  at: Instant;
}
