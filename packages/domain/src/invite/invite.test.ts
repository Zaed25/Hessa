import { describe, expect, it } from "vitest";
import { canJoin, fitsOffering, normalizeSyrianMobile, validateNewStudent } from "./invite";

describe("Syrian mobile numbers", () => {
  it("accepts local, international and Arabic-digit forms", () => {
    for (const text of ["0933 222 001", "+963 933 222 001", "00963933222001", "963933222001", "933 222 001", "٠٩٣٣٢٢٢٠٠١"]) {
      expect(normalizeSyrianMobile(text)).toEqual({ ok: true, value: "0933222001" });
    }
  });
  it("refuses landlines and short or long numbers", () => {
    for (const text of ["011 222 3333", "0933 222 00", "0933 222 0011", ""]) {
      expect(normalizeSyrianMobile(text)).toEqual({ ok: false, error: "phone_invalid" });
    }
  });
});

describe("adding a student (PRD §19.4)", () => {
  const base = { name: " ليان ", gradeId: "bac-sci", guardianPhone: "0933 222 003" };
  it("cleans the name and number", () => {
    expect(validateNewStudent(base)).toEqual({ ok: true, value: { name: "ليان", gradeId: "bac-sci", guardianPhone: "0933222003" } });
  });
  it("needs a name, a grade and the guardian's mobile", () => {
    expect(validateNewStudent({ ...base, name: "  " })).toEqual({ ok: false, error: "name_required" });
    expect(validateNewStudent({ ...base, gradeId: "" })).toEqual({ ok: false, error: "grade_required" });
    expect(validateNewStudent({ ...base, guardianPhone: "123" })).toEqual({ ok: false, error: "phone_invalid" });
  });
});

describe("the student fits the teacher's offering", () => {
  const offered = { gradeIds: ["bac-sci", "g9"], modes: ["teacher_home"] };
  it("accepts a listed grade and place", () => {
    expect(fitsOffering({ gradeId: "g9", mode: "teacher_home", offered })).toEqual({ ok: true, value: true });
  });
  it("refuses a grade the teacher doesn't teach, or a place not offered", () => {
    expect(fitsOffering({ gradeId: "g7", mode: "teacher_home", offered })).toEqual({ ok: false, error: "grade_not_taught" });
    expect(fitsOffering({ gradeId: "g9", mode: "online", offered })).toEqual({ ok: false, error: "mode_not_offered" });
  });
});

describe("the guardian joins from the link", () => {
  it("works only from the number the teacher typed", () => {
    expect(canJoin({ invitePhone: "0933222001", guardianPhone: "+963 933 222 001", joined: false })).toEqual({ ok: true, value: true });
    expect(canJoin({ invitePhone: "0933222001", guardianPhone: "0933222002", joined: false })).toEqual({ ok: false, error: "phone_mismatch" });
  });
  it("works once", () => {
    expect(canJoin({ invitePhone: "0933222001", guardianPhone: "0933222001", joined: true })).toEqual({ ok: false, error: "already_joined" });
  });
});
