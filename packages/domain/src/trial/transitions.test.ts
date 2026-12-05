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
} from "./transitions";

const BEFORE = at("2026-12-12", "12:00");
const AFTER_DEADLINE = at("2026-12-12", "14:00");

describe("trial lifecycle (PRD 16.3)", () => {
  it("accepts a pending request before the deadline", () => {
    const result = acceptTrial(trial(), BEFORE);
    expect(result.ok && result.value).toMatchObject({ status: "confirmed", confirmedStart: at("2026-12-12", "16:00") });
  });

  it("refuses to accept at or after the deadline", () => {
    expect(acceptTrial(trial(), AFTER_DEADLINE)).toEqual({ ok: false, error: "deadline_passed" });
  });

  it("expires an unanswered request at the deadline (acceptance 3)", () => {
    expect(expireIfDue(trial(), at("2026-12-12", "13:59")).status).toBe("pending");
    expect(expireIfDue(trial(), AFTER_DEADLINE).status).toBe("expired");
  });

  it("counters with 1–3 distinct times, sorted", () => {
    const options = [at("2026-12-14", "17:00"), at("2026-12-13", "17:00")];
    const result = counterTrial(trial(), { options, now: BEFORE });
    expect(result.ok && result.value.counterOptions).toEqual([options[1], options[0]]);
    expect(counterTrial(trial(), { options: [], now: BEFORE })).toEqual({ ok: false, error: "no_options" });
    const four = [1, 2, 3, 4].map((d) => at(`2026-12-1${d + 3}`, "17:00"));
    expect(counterTrial(trial(), { options: four, now: BEFORE })).toEqual({ ok: false, error: "too_many_options" });
    expect(counterTrial(trial(), { options: [options[0]!, options[0]!], now: BEFORE })).toEqual({
      ok: false,
      error: "duplicate_options",
    });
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

  it("lets the family withdraw an open request before the deadline only", () => {
    expect(withdrawTrial(trial(), BEFORE).ok).toBe(true);
    expect(withdrawTrial(trial(), AFTER_DEADLINE)).toEqual({ ok: false, error: "deadline_passed" });
    expect(withdrawTrial(trial({ status: "confirmed" }), BEFORE)).toEqual({ ok: false, error: "invalid_state" });
  });

  it("tells a family miss apart from a teacher miss", () => {
    const countered = trial({ status: "countered", counteredAt: BEFORE, counterOptions: [at("2026-12-14", "17:00")] });
    expect(expireIfDue(countered, at("2026-12-13", "00:00")).status).toBe("counter_expired");
  });

  it("closes the family's choice exactly at their deadline", () => {
    const option = at("2026-12-14", "17:00");
    const countered = trial({ status: "countered", counteredAt: BEFORE, counterOptions: [option] });
    const deadline = at("2026-12-13", "00:00");
    expect(chooseCounterOption(countered, { option, now: deadline - 1 }).ok).toBe(true);
    expect(chooseCounterOption(countered, { option, now: deadline })).toEqual({ ok: false, error: "deadline_passed" });
    expect(declineCounter(countered, deadline)).toEqual({ ok: false, error: "deadline_passed" });
  });
});
