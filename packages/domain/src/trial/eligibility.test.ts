import { describe, expect, it } from "vitest";
import { trial } from "../test/trial-fixture";
import { canRequestTrial, usesUpTrial } from "./eligibility";

const ask = (studentRequests: ReturnType<typeof trial>[]) =>
  canRequestTrial({ studentRequests, teacherId: "t1", subjectId: "math" });

describe("one trial per child, teacher and subject (acceptance 6, PRD 17.3)", () => {
  it("blocks a second trial after one was done", () => {
    expect(ask([trial({ status: "confirmed", lessonStatus: "done" })])).toEqual({ ok: false, error: "trial_already_used" });
  });

  it("allows a new trial after a decline, expiry, time taken or withdrawal", () => {
    for (const status of ["declined", "expired", "time_taken", "withdrawn", "counter_declined", "counter_expired"] as const) {
      expect(ask([trial({ status })]).ok).toBe(true);
    }
  });

  it("gives the trial back after an early family cancel or a teacher cancel, not a late one", () => {
    expect(usesUpTrial(trial({ status: "confirmed", lessonStatus: "cancelled" }))).toBe(false);
    expect(usesUpTrial(trial({ status: "confirmed", lessonStatus: "teacher_cancelled" }))).toBe(false);
    expect(usesUpTrial(trial({ status: "confirmed", lessonStatus: "cancelled_late" }))).toBe(true);
    expect(usesUpTrial(trial({ status: "confirmed", lessonStatus: "student_absent" }))).toBe(true);
  });

  it("allows the same teacher in another subject", () => {
    expect(ask([trial({ status: "confirmed", lessonStatus: "done", subjectId: "physics" })]).ok).toBe(true);
  });

  it("caps open requests at 5 per child (acceptance 7)", () => {
    const open = [1, 2, 3, 4, 5].map((n) => trial({ id: `r${n}`, teacherId: `t${n + 1}` }));
    expect(ask(open)).toEqual({ ok: false, error: "too_many_open_requests" });
    expect(ask(open.slice(1)).ok).toBe(true);
  });
});
