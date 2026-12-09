import { err, ok, type Result } from "../shared/result";
import { TRIAL_RULES, type TrialError, type TrialRequest } from "./types";

const OPEN = new Set(["awaiting_guardian", "pending", "countered"]);

/**
 * Checked before a family sends a request. Only the flood guard stays: a family may try the
 * same teacher again whenever it wants (PRD §19.3). `studentRequests` are all of this child's requests.
 */
export function canRequestTrial(input: { studentRequests: TrialRequest[] }): Result<true, TrialError> {
  const open = input.studentRequests.filter((r) => OPEN.has(r.status)).length;
  if (open >= TRIAL_RULES.maxOpenRequestsPerStudent) return err("too_many_open_requests");
  return ok(true);
}
