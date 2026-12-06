import { describe, expect, it } from "vitest";
import { canRecord, countActivePlanStudents, holdsTime, isAwaitingRecord } from "./recording";

const NOW = 1_000_000;

describe("lesson recording", () => {
  it("records a started lesson once, never twice", () => {
    const lesson = { status: "scheduled" as const, start: NOW - 1 };
    expect(canRecord({ lesson, status: "done", now: NOW }).ok).toBe(true);
    expect(canRecord({ lesson: { ...lesson, status: "done" }, status: "done", now: NOW })).toEqual({ ok: false, error: "already_recorded" });
  });

  it("allows only an apology before the start", () => {
    const lesson = { status: "scheduled" as const, start: NOW + 1 };
    expect(canRecord({ lesson, status: "done", now: NOW })).toEqual({ ok: false, error: "not_started" });
    expect(canRecord({ lesson, status: "teacher_cancelled", now: NOW }).ok).toBe(true);
  });

  it("flags only past, unrecorded lessons as awaiting", () => {
    expect(isAwaitingRecord({ status: "scheduled", end: NOW }, NOW)).toBe(true);
    expect(isAwaitingRecord({ status: "scheduled", end: NOW + 1 }, NOW)).toBe(false);
    expect(isAwaitingRecord({ status: "done", end: NOW - 1 }, NOW)).toBe(false);
  });

  it("frees time only for cancellations", () => {
    expect(holdsTime("scheduled")).toBe(true);
    expect(holdsTime("student_absent")).toBe(true);
    expect(holdsTime("cancelled")).toBe(false);
    expect(holdsTime("teacher_cancelled")).toBe(false);
  });

  it("counts distinct plan students ahead, ignoring trials, past and cancelled lessons", () => {
    const day = 86_400_000;
    const lessons = [
      { studentId: "a", status: "scheduled" as const, start: NOW + day, fromPlan: true },
      { studentId: "a", status: "scheduled" as const, start: NOW + 2 * day, fromPlan: true },
      { studentId: "b", status: "scheduled" as const, start: NOW + day, fromPlan: false },
      { studentId: "c", status: "done" as const, start: NOW - day, fromPlan: true },
      { studentId: "d", status: "cancelled" as const, start: NOW + day, fromPlan: true },
      { studentId: "e", status: "scheduled" as const, start: NOW + 40 * day, fromPlan: true },
    ];
    expect(countActivePlanStudents({ lessons, now: NOW, horizonDays: 28 })).toBe(1);
  });
});
