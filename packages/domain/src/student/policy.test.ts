import { describe, expect, it } from "vitest";
import { ageBandOf, canStudentBook, DEFAULT_STUDENT_POLICY, guardianSees, needsGuardianApproval, type StudentPolicy } from "./policy";

const minor = { ageBand: "minor" as const, guardianId: "" };
const linked = { ...minor, guardianId: "g-1" };
const adult = { ageBand: "adult" as const, guardianId: "" };
const optional: StudentPolicy = { ...DEFAULT_STUDENT_POLICY, guardianLink: "optional" };

describe("a student's age", () => {
  it("puts 13 to 17 as a minor and 18 up as an adult", () => {
    expect(ageBandOf(13)).toEqual({ ok: true, value: "minor" });
    expect(ageBandOf(17)).toEqual({ ok: true, value: "minor" });
    expect(ageBandOf(18)).toEqual({ ok: true, value: "adult" });
  });
  it("sends under 13 to a parent, and asks again for a missing age", () => {
    expect(ageBandOf(12)).toEqual({ ok: false, error: "too_young" });
    expect(ageBandOf(undefined)).toEqual({ ok: false, error: "age_required" });
    expect(ageBandOf(15.5)).toEqual({ ok: false, error: "age_required" });
  });
});

describe("booking by a student (platform setting: guardian link)", () => {
  it("by default, a minor links a guardian before the first request", () => {
    expect(canStudentBook({ student: minor, policy: DEFAULT_STUDENT_POLICY })).toEqual({ ok: false, error: "guardian_required" });
    expect(canStudentBook({ student: linked, policy: DEFAULT_STUDENT_POLICY }).ok).toBe(true);
  });
  it("lets a minor book alone when the team made linking optional", () => {
    expect(canStudentBook({ student: minor, policy: optional }).ok).toBe(true);
  });
  it("never asks an adult for a guardian", () => {
    expect(canStudentBook({ student: adult, policy: DEFAULT_STUDENT_POLICY }).ok).toBe(true);
  });
});

describe("a teacher coming to a minor's home (platform setting: home-visit approval)", () => {
  const ask = (over: Partial<Parameters<typeof needsGuardianApproval>[0]>) =>
    needsGuardianApproval({ student: linked, mode: "student_home", policy: DEFAULT_STUDENT_POLICY, bookedBy: "student", ...over });
  it("waits for the guardian by default", () => {
    expect(ask({})).toBe(true);
  });
  it("doesn't wait for online or at the teacher's, for an adult, or when the guardian booked it", () => {
    expect(ask({ mode: "online" })).toBe(false);
    expect(ask({ mode: "teacher_home" })).toBe(false);
    expect(ask({ student: adult })).toBe(false);
    expect(ask({ bookedBy: "guardian" })).toBe(false);
  });
  it("only tells the guardian when the team turned approval off", () => {
    expect(ask({ policy: { ...DEFAULT_STUDENT_POLICY, homeVisitApproval: "none" } })).toBe(false);
  });
});

describe("what the guardian sees", () => {
  it("sees everything of a linked minor", () => {
    expect(guardianSees(linked)).toBe(true);
    expect(guardianSees(minor)).toBe(false);
    expect(guardianSees(adult)).toBe(false);
  });
});
