import { HOUR_MS, type Instant } from "../time/units";
import { TRIAL_RULES, type TrialRequest } from "./types";

/** The earlier of 12h after asking, or 2h before the lesson (PRD 16.3). */
export function replyDeadline(askedAt: Instant, lessonStart: Instant): Instant {
  return Math.min(
    askedAt + TRIAL_RULES.responseWindowHours * HOUR_MS,
    lessonStart - TRIAL_RULES.responseCutoffBeforeLessonHours * HOUR_MS,
  );
}

/** Who must answer next, and by when. Undefined once the request is closed. */
export function currentDeadline(request: TrialRequest): Instant | undefined {
  if (request.status === "pending") return replyDeadline(request.sentAt, request.proposedStart);
  if (request.status === "countered" && request.counteredAt !== undefined) {
    // The family's clock runs against the earliest offered time (PRD 17.3).
    return replyDeadline(request.counteredAt, Math.min(...request.counterOptions));
  }
  return undefined;
}
