import { describe, expect, it } from "vitest";
import { at } from "../test/clock";
import { trial } from "../test/trial-fixture";
import {
  acceptTrial,
  chooseCounterOption,
  counterTrial,
  declineCounter,
  declineTrial,
  expireIfDue,
  withdrawTrial,
  approveByGuardian,
  declineByGuardian,
} from "./transitions";
import { reachedTeacher } from "./types";

const BEFORE = at("2026-12-12", "12:00");
/** The asked time (fixture: 16:00). Nothing else closes a request (PRD §19.3). */
const AT_LESSON = at("2026-12-12", "16:00");

describe("trial lifecycle (PRD 16.3, §19.3)", () => {
  it("accepts a pending request any time before the lesson, even hours later", () => {
    expect(acceptTrial(trial(), at("2026-12-12", "15:59")).ok).toBe(true);
    const result = acceptTrial(trial(), BEFORE);
    expect(result.ok && result.value).toMatchObject({ status: "confirmed", confirmedStart: at("2026-12-12", "16:00") });
  });

  it("refuses to accept once the lesson time has come", () => {
    expect(acceptTrial(trial(), AT_LESSON)).toEqual({ ok: false, error: "deadline_passed" });
  });

  it("closes an unanswered request only when its time has passed", () => {
    expect(expireIfDue(trial(), at("2026-12-12", "15:59")).status).toBe("pending");
    expect(expireIfDue(trial(), AT_LESSON).status).toBe("expired");
  });

  it("counters with exactly one other time", () => {
    const options = [at("2026-12-14", "17:00"), at("2026-12-13", "17:00")];
    const result = counterTrial(trial(), { options: [options[0]!], now: BEFORE });
    expect(result.ok && result.value.counterOptions).toEqual([options[0]]);
    expect(counterTrial(trial(), { options: [], now: BEFORE })).toEqual({ ok: false, error: "no_options" });
    expect(counterTrial(trial(), { options, now: BEFORE })).toEqual({ ok: false, error: "too_many_options" });
  });

  it("lets the family pick only an offered time", () => {
    const option = at("2026-12-14", "17:00");
    const countered = trial({ status: "countered", counteredAt: BEFORE, counterOptions: [option] });
    const picked = chooseCounterOption(countered, { option, now: BEFORE });
    expect(picked.ok && picked.value).toMatchObject({ status: "confirmed", confirmedStart: option });
    expect(chooseCounterOption(countered, { option: option + 1, now: BEFORE })).toEqual({
      ok: false,
      error: "option_not_offered",
    });
    const declined = declineCounter(countered, BEFORE);
    expect(declined.ok && declined.value.status).toBe("counter_declined");
  });

  it("declines with a reason, and only from pending", () => {
    const result = declineTrial(trial(), { reason: "no_time", now: BEFORE });
    expect(result.ok && result.value).toMatchObject({ status: "declined", declineReason: "no_time" });
    expect(acceptTrial(trial({ status: "declined" }), BEFORE)).toEqual({ ok: false, error: "invalid_state" });
  });

  it("lets the family withdraw an open request until its time", () => {
    expect(withdrawTrial(trial(), BEFORE).ok).toBe(true);
    expect(withdrawTrial(trial(), AT_LESSON)).toEqual({ ok: false, error: "deadline_passed" });
    expect(withdrawTrial(trial({ status: "confirmed" }), BEFORE)).toEqual({ ok: false, error: "invalid_state" });
  });

  it("keeps the teacher's offer open until that time, then closes it as a family miss", () => {
    const option = at("2026-12-14", "17:00");
    const countered = trial({ status: "countered", counteredAt: BEFORE, counterOptions: [option] });
    expect(expireIfDue(countered, at("2026-12-14", "16:59")).status).toBe("countered");
    expect(chooseCounterOption(countered, { option, now: option - 1 }).ok).toBe(true);
    expect(expireIfDue(countered, option).status).toBe("counter_expired");
    expect(chooseCounterOption(countered, { option, now: option })).toEqual({ ok: false, error: "deadline_passed" });
    expect(declineCounter(countered, option)).toEqual({ ok: false, error: "deadline_passed" });
  });

  it("refuses an offered time that has already passed, even if the request is still open", () => {
    const past = at("2026-12-13", "17:00");
    const later = at("2026-12-14", "17:00");
    // Two options can only come from old data; the later one keeps the request open.
    const countered = trial({ status: "countered", counteredAt: BEFORE, counterOptions: [past, later] });
    expect(chooseCounterOption(countered, { option: past, now: past })).toEqual({ ok: false, error: "deadline_passed" });
    expect(chooseCounterOption(countered, { option: later, now: past }).ok).toBe(true);
  });
});

describe("a minor's home visit waits for the guardian (PRD §20)", () => {
  const waiting = () => trial({ status: "awaiting_guardian", heldForGuardian: true });
  it("goes to the teacher once the guardian says yes, and the teacher's clock starts then", () => {
    const approved = approveByGuardian(waiting(), BEFORE);
    expect(approved.ok && approved.value).toMatchObject({ status: "pending", sentAt: BEFORE });
    expect(approved.ok && reachedTeacher(approved.value)).toBe(true);
    expect(reachedTeacher(waiting())).toBe(false);
  });
  it("the teacher can't answer it before that", () => {
    expect(acceptTrial(waiting(), BEFORE)).toEqual({ ok: false, error: "invalid_state" });
    expect(counterTrial(waiting(), { options: [AT_LESSON], now: BEFORE })).toEqual({ ok: false, error: "invalid_state" });
  });
  it("the guardian can say no, the student can withdraw, and it closes when the time passes", () => {
    expect(declineByGuardian(waiting(), BEFORE)).toMatchObject({ ok: true, value: { status: "guardian_declined" } });
    expect(withdrawTrial(waiting(), BEFORE)).toMatchObject({ ok: true, value: { status: "withdrawn" } });
    const expired = expireIfDue(waiting(), AT_LESSON);
    expect(expired.status).toBe("expired");
    expect(reachedTeacher(expired)).toBe(false);
    const refused = declineByGuardian(waiting(), BEFORE);
    expect(refused.ok && reachedTeacher(refused.value)).toBe(false);
    expect(approveByGuardian(waiting(), AT_LESSON)).toEqual({ ok: false, error: "deadline_passed" });
  });
  it("only a waiting request can be approved", () => {
    expect(approveByGuardian(trial(), BEFORE)).toEqual({ ok: false, error: "invalid_state" });
  });
});
