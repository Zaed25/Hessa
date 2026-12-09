import { MINUTE_MS, overlaps, widen, type Interval } from "../time/units";
import type { TrialRequest } from "./types";

/**
 * After the teacher confirms a lesson, other open requests that clash with it close as
 * "time taken" (PRD 16.2, 17.3). A countered request only loses the clashing options;
 * it closes when none are left: the teacher's other times are still worth offering.
 * Only requests to `teacherId` are touched.
 */
export function applyTimeTaken(input: {
  requests: TrialRequest[];
  teacherId: string;
  taken: Interval;
  gapMin: number;
}): TrialRequest[] {
  const blocked = widen(input.taken, input.gapMin);
  return input.requests.map((request) => {
    if (request.teacherId !== input.teacherId) return request;
    const clashes = (start: number) => overlaps(blocked, { start, end: start + request.durationMin * MINUTE_MS });
    if (request.status === "pending" || request.status === "awaiting_guardian") {
      return clashes(request.proposedStart) ? { ...request, status: "time_taken" } : request;
    }
    if (request.status !== "countered") return request;
    const remaining = request.counterOptions.filter((option) => !clashes(option));
    if (remaining.length === request.counterOptions.length) return request;
    return remaining.length === 0
      ? { ...request, status: "time_taken", counterOptions: [] }
      : { ...request, counterOptions: remaining };
  });
}
