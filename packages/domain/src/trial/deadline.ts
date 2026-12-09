import { HOUR_MS, type Instant } from "../time/units";
import { TRIAL_RULES, type TrialRequest } from "./types";

/*
 * No invented reply clocks (PRD §19.3). A request stays open until the time it asks for has
 * passed, because then there is nothing left to answer. Waiting too long only changes what
 * people are told, never what they are allowed to do.
 */

/** When an open request closes by itself: the asked time, or the last time the teacher offered.
 * A countered request always has an option (`counterTrial` refuses none), so undefined there is unreachable. */
export function closesAt(request: TrialRequest): Instant | undefined {
  if (request.status === "pending" || request.status === "awaiting_guardian") return request.proposedStart;
  if (request.status === "countered" && request.counterOptions.length > 0) return Math.max(...request.counterOptions);
  return undefined;
}

/** After a day without an answer the family sees "ما رد؟ اتصل فيه أو شوف غيرو". */
export function familyShouldNudge(request: TrialRequest, now: Instant): boolean {
  return request.status === "pending" && now - request.sentAt >= TRIAL_RULES.nudgeFamilyAfterHours * HOUR_MS;
}

/** After 6 hours the teacher gets a reminder (a notification on the server, a mark in the inbox here). */
export function teacherShouldBeReminded(request: TrialRequest, now: Instant): boolean {
  return request.status === "pending" && now - request.sentAt >= TRIAL_RULES.remindTeacherAfterHours * HOUR_MS;
}
