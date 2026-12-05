import { err, ok, type Result } from "../shared/result";
import { TRIAL_RULES, type TrialError, type TrialRequest } from "./types";

const OPEN = new Set(["pending", "countered"]);

/** Whether a request uses up the one trial per (child, teacher, subject) (PRD 16.3, 17.3). */
/*
 * "counter_declined" and "counter_expired" give the trial back: the family never had a
 * lesson, and the teacher's times simply did not suit them.
 */
export function usesUpTrial(request: TrialRequest): boolean {
  if (OPEN.has(request.status)) return true;
  if (request.status !== "confirmed") return false;
  // An early family cancellation or a teacher cancellation gives the trial back.
  return request.lessonStatus !== "cancelled" && request.lessonStatus !== "teacher_cancelled";
}

/** Checked before a family sends a new trial request. `studentRequests` are all of this child's requests. */
export function canRequestTrial(input: {
  studentRequests: TrialRequest[];
  teacherId: string;
  subjectId: string;
}): Result<true, TrialError> {
  const sameTrial = input.studentRequests.filter(
    (r) => r.teacherId === input.teacherId && r.subjectId === input.subjectId,
  );
  if (sameTrial.some(usesUpTrial)) return err("trial_already_used");
  const open = input.studentRequests.filter((r) => OPEN.has(r.status)).length;
  if (open >= TRIAL_RULES.maxOpenRequestsPerStudent) return err("too_many_open_requests");
  return ok(true);
}
