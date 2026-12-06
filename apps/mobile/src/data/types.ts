import type { CancellationPolicy, Instant, LessonMode, LessonStatus, TeacherSchedule, TrialRequest } from "@hessa/domain";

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
}

export interface Student {
  id: string;
  guardianId: string;
  name: string;
  gradeId: string;
  areaId: string;
  notes?: string;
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
}

/** A trial request plus what the app needs to show it. */
export interface TrialRequestRecord extends TrialRequest {
  mode: Mode;
}

export interface Charge {
  lessonId: string;
  amount: number;
}

export type Role = "guardian" | "teacher";

export interface Session {
  role: Role;
  userId: string;
}
