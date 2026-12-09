import { err, ok, type Result } from "../shared/result";
import type { Instant } from "../time/units";
import { closesAt } from "./deadline";
import { TRIAL_RULES, type DeclineReason, type TrialError, type TrialRequest, type TrialStatus } from "./types";

type Outcome = Result<TrialRequest, TrialError>;

/** Guards shared by every move: the request must be open in an allowed state, and its time not passed. */
function guard(request: TrialRequest, allowed: TrialStatus[], now: Instant): TrialError | undefined {
  if (!allowed.includes(request.status)) return "invalid_state";
  const closes = closesAt(request);
  if (closes !== undefined && now >= closes) return "deadline_passed";
  return undefined;
}

export function acceptTrial(request: TrialRequest, now: Instant): Outcome {
  const problem = guard(request, ["pending"], now);
  if (problem) return err(problem);
  return ok({ ...request, status: "confirmed", confirmedStart: request.proposedStart, lessonStatus: "scheduled" });
}

export function counterTrial(request: TrialRequest, input: { options: Instant[]; now: Instant }): Outcome {
  const problem = guard(request, ["pending"], input.now) ?? checkOptions(input.options);
  if (problem) return err(problem);
  const options = [...input.options].sort((a, b) => a - b);
  return ok({ ...request, status: "countered", counterOptions: options, counteredAt: input.now });
}

function checkOptions(options: Instant[]): TrialError | undefined {
  if (options.length === 0) return "no_options";
  if (options.length > TRIAL_RULES.maxCounterOptions) return "too_many_options";
  if (new Set(options).size !== options.length) return "duplicate_options";
  return undefined;
}

export function chooseCounterOption(request: TrialRequest, input: { option: Instant; now: Instant }): Outcome {
  const problem = guard(request, ["countered"], input.now);
  if (problem) return err(problem);
  if (!request.counterOptions.includes(input.option)) return err("option_not_offered");
  if (input.option <= input.now) return err("deadline_passed");
  return ok({ ...request, status: "confirmed", confirmedStart: input.option, lessonStatus: "scheduled" });
}

export function declineCounter(request: TrialRequest, now: Instant): Outcome {
  const problem = guard(request, ["countered"], now);
  return problem ? err(problem) : ok({ ...request, status: "counter_declined" });
}

export function declineTrial(request: TrialRequest, input: { reason: DeclineReason; now: Instant }): Outcome {
  const problem = guard(request, ["pending"], input.now);
  return problem ? err(problem) : ok({ ...request, status: "declined", declineReason: input.reason });
}

/** The family can withdraw while the request is open. */
export function withdrawTrial(request: TrialRequest, now: Instant): Outcome {
  const problem = guard(request, ["awaiting_guardian", "pending", "countered"], now);
  return problem ? err(problem) : ok({ ...request, status: "withdrawn" });
}

/**
 * The guardian says yes to a minor's home-visit request (PRD §20): only now does the teacher see
 * it, so the teacher's clock (reminders, nudges) starts from this moment.
 */
export function approveByGuardian(request: TrialRequest, now: Instant): Outcome {
  const problem = guard(request, ["awaiting_guardian"], now);
  return problem ? err(problem) : ok({ ...request, status: "pending", sentAt: now, heldForGuardian: false });
}

export function declineByGuardian(request: TrialRequest, now: Instant): Outcome {
  const problem = guard(request, ["awaiting_guardian"], now);
  return problem ? err(problem) : ok({ ...request, status: "guardian_declined" });
}

/** Run on every read and by the nightly job: closes requests whose time has passed. */
export function expireIfDue(request: TrialRequest, now: Instant): TrialRequest {
  const closes = closesAt(request);
  if (closes === undefined || now < closes) return request;
  return { ...request, status: request.status === "countered" ? "counter_expired" : "expired" };
}
