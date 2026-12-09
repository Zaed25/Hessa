import { err, ok, type Result } from "../shared/result";
import type { LessonMode } from "../search/match";
import type { LocalDate } from "../time/damascus";

/*
 * Student accounts (round 4, founder decision 9 Dec 2026): a student, minor or not, has an
 * account of their own and books by themselves. A linked guardian sees everything and can do
 * the same. Two rules are platform settings the Hessa team sets from the control panel.
 */

export const STUDENT_RULES = {
  /** Store rules are much stricter below 13; younger children are signed up by a parent. */
  minAge: 13,
  adultAge: 18,
} as const;

export interface StudentPolicy {
  /** "before_booking": a minor links a guardian before the first request. "optional": not needed. */
  guardianLink: "before_booking" | "optional";
  /** "guardian": a minor's home-visit request waits for the guardian. "none": the guardian is told. */
  homeVisitApproval: "guardian" | "none";
}

export const DEFAULT_STUDENT_POLICY: Readonly<StudentPolicy> = Object.freeze({ guardianLink: "before_booking", homeVisitApproval: "guardian" });

export type AgeBand = "minor" | "adult";
export type StudentError = "too_young" | "age_required" | "guardian_required";

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A real calendar day: "2024-13-45" and "2023-02-29" are not. */
const isRealDate = (m: RegExpExecArray) => {
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
};

/** Full years on `today`, both Damascus dates ("YYYY-MM-DD"); a birthday counts from its day. */
export function ageOn(input: { birthDate: LocalDate; today: LocalDate }): number | undefined {
  const b = DATE.exec(input.birthDate);
  const t = DATE.exec(input.today);
  if (!b || !t || !isRealDate(b) || !isRealDate(t) || input.birthDate > input.today) return undefined;
  const years = Number(t[1]) - Number(b[1]);
  const before = `${t[2]}-${t[3]}` < `${b[2]}-${b[3]}`;
  return before ? years - 1 : years;
}

/**
 * The age band from the date of birth (PRD §17.3), worked out again each time so it never goes
 * stale: a minor becomes an adult on their 18th birthday. Under 13 can't sign up alone.
 */
export function ageBandOf(input: { birthDate?: LocalDate; today: LocalDate }): Result<AgeBand, StudentError> {
  const age = input.birthDate ? ageOn({ birthDate: input.birthDate, today: input.today }) : undefined;
  if (age === undefined) return err("age_required");
  if (age < STUDENT_RULES.minAge) return err("too_young");
  return ok(age >= STUDENT_RULES.adultAge ? "adult" : "minor");
}

interface StudentLike {
  ageBand: AgeBand;
  /** Missing or empty when no guardian is linked yet. */
  guardianId?: string;
}

/** Whether this student can send a request or accept a plan now. */
export function canStudentBook(input: { student: StudentLike; policy: StudentPolicy }): Result<true, StudentError> {
  const { student, policy } = input;
  if (student.ageBand === "minor" && policy.guardianLink === "before_booking" && !student.guardianId) return err("guardian_required");
  return ok(true);
}

/**
 * A teacher coming to a minor's home waits for the guardian's yes when the platform says so.
 * With no guardian linked (only possible when linking is optional) it still waits: the request
 * stays with the student until a guardian is linked and says yes.
 */
export function needsGuardianApproval(input: { student: StudentLike; mode: LessonMode; policy: StudentPolicy; bookedBy: "student" | "guardian" }): boolean {
  const { student, policy } = input;
  if (input.bookedBy === "guardian" || student.ageBand === "adult" || input.mode !== "student_home") return false;
  return policy.homeVisitApproval === "guardian";
}

/** Who sees a minor's requests, lessons, plans, ledger and messages: the guardian always, when linked. */
export const guardianSees = (student: StudentLike): boolean => student.ageBand === "minor" && !!student.guardianId;
