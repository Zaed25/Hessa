import { err, ok, type Result } from "../shared/result";
import type { LessonMode } from "../search/match";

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

export const DEFAULT_STUDENT_POLICY: StudentPolicy = { guardianLink: "before_booking", homeVisitApproval: "guardian" };

export type AgeBand = "minor" | "adult";
export type StudentError = "too_young" | "age_required" | "guardian_required";

/** The age band from the age the student types; under 13 can't sign up alone. */
export function ageBandOf(age: number | undefined): Result<AgeBand, StudentError> {
  if (age === undefined || !Number.isInteger(age) || age <= 0) return err("age_required");
  if (age < STUDENT_RULES.minAge) return err("too_young");
  return ok(age >= STUDENT_RULES.adultAge ? "adult" : "minor");
}

interface StudentLike {
  ageBand: AgeBand;
  /** Empty when no guardian is linked yet. */
  guardianId: string;
}

/** Whether this student can send a request or accept a plan now. */
export function canStudentBook(input: { student: StudentLike; policy: StudentPolicy }): Result<true, StudentError> {
  const { student, policy } = input;
  if (student.ageBand === "minor" && policy.guardianLink === "before_booking" && !student.guardianId) return err("guardian_required");
  return ok(true);
}

/**
 * A teacher coming to a minor's home waits for the guardian's yes when the platform says so.
 * With no guardian linked (only possible when linking is optional) there is no one to ask, so the
 * request waits until one is linked.
 */
export function needsGuardianApproval(input: { student: StudentLike; mode: LessonMode; policy: StudentPolicy; bookedBy: "student" | "guardian" }): boolean {
  const { student, policy } = input;
  if (input.bookedBy === "guardian" || student.ageBand === "adult" || input.mode !== "student_home") return false;
  return policy.homeVisitApproval === "guardian";
}

/** Who sees a minor's requests, lessons, plans, ledger and messages: the guardian always, when linked. */
export const guardianSees = (student: StudentLike): boolean => student.ageBand === "minor" && student.guardianId !== "";
