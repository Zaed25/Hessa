import { describe, expect, it } from "vitest";
import { accountsForPhone, normalizeCode, normalizeLoginPhone, validateNewAccount, type Account } from "./login";

const rana: Account = { role: "guardian", id: "g-rana", name: "رنا", phone: "0933222001" };
const samer: Account = { role: "teacher", id: "t-samer", name: "سامر", phone: "0944 111 001" };

describe("the sign-in code", () => {
  it("takes six digits in any script", () => {
    expect(normalizeCode("123 456")).toEqual({ ok: true, value: "123456" });
    expect(normalizeCode("١٢٣٤٥٦")).toEqual({ ok: true, value: "123456" });
  });
  it("refuses short, long or non-digit codes", () => {
    for (const text of ["12345", "1234567", "12a456", ""]) expect(normalizeCode(text)).toEqual({ ok: false, error: "code_invalid" });
  });
});

describe("the sign-in number", () => {
  it("uses the Syrian mobile rule", () => {
    expect(normalizeLoginPhone("+963 944 111 001")).toEqual({ ok: true, value: "0944111001" });
    expect(normalizeLoginPhone("011 222 3333")).toEqual({ ok: false, error: "phone_invalid" });
  });
});

describe("finding the person behind a number", () => {
  it("matches however the number was typed when saved", () => {
    expect(accountsForPhone("0944111001", [rana, samer])).toEqual([samer]);
  });
  it("finds nobody for a new number", () => {
    expect(accountsForPhone("0999999999", [rana, samer])).toEqual([]);
  });
});

describe("signing up", () => {
  it("is for adults only: a minor never gets an account of their own (PRD §19.5)", () => {
    for (const adult of [undefined, false]) {
      expect(validateNewAccount({ adult, role: "guardian", name: "سلمى", areaId: "mezzeh", today: "2026-12-09", existing: [] })).toEqual({ ok: false, error: "adult_required" });
      expect(validateNewAccount({ adult, role: "teacher", name: "هبة", gender: "female", today: "2026-12-09", existing: [] })).toEqual({ ok: false, error: "adult_required" });
    }
  });
  it("needs a name, and an area for families", () => {
    expect(validateNewAccount({ adult: true, role: "teacher", name: "  ", today: "2026-12-09", existing: [] })).toEqual({ ok: false, error: "name_required" });
    expect(validateNewAccount({ adult: true, role: "teacher", name: "هبة", today: "2026-12-09", existing: [] })).toEqual({ ok: false, error: "gender_required" });
    expect(validateNewAccount({ adult: true, role: "guardian", name: "هبة", today: "2026-12-09", existing: [] })).toEqual({ ok: false, error: "area_required" });
    expect(validateNewAccount({ adult: true, role: "guardian", name: " هبة ", areaId: "mezzeh", today: "2026-12-09", existing: [] })).toEqual({ ok: true, value: { role: "guardian", name: "هبة", areaId: "mezzeh", adult: true } });
  });
  it("lets a parent also sign up as a teacher, but not twice as the same", () => {
    expect(validateNewAccount({ adult: true, role: "teacher", name: "رنا", gender: "female", today: "2026-12-09", existing: [rana] }).ok).toBe(true);
    expect(validateNewAccount({ adult: true, role: "guardian", name: "رنا", areaId: "mezzeh", today: "2026-12-09", existing: [rana] })).toEqual({ ok: false, error: "already_registered" });
  });
});

describe("a student signs up (PRD §20)", () => {
  const base = { role: "student" as const, name: " نور ", areaId: "mezzeh", gradeId: "g9", today: "2026-12-09", existing: [] as Account[] };
  it("gets an account from 13, as a minor until 18, with no 'I'm 18' box", () => {
    expect(validateNewAccount({ ...base, birthDate: "2011-05-01" })).toEqual({ ok: true, value: { role: "student", name: "نور", areaId: "mezzeh", gradeId: "g9", birthDate: "2011-05-01", ageBand: "minor" } });
    expect(validateNewAccount({ ...base, birthDate: "2008-01-01" })).toMatchObject({ ok: true, value: { ageBand: "adult" } });
  });
  it("sends under 13 to a parent and needs a grade, an area and a date of birth", () => {
    expect(validateNewAccount({ ...base, birthDate: "2014-01-01" })).toEqual({ ok: false, error: "too_young" });
    expect(validateNewAccount({ ...base })).toEqual({ ok: false, error: "age_required" });
    expect(validateNewAccount({ ...base, gradeId: undefined, birthDate: "2011-05-01" })).toEqual({ ok: false, error: "grade_required" });
    expect(validateNewAccount({ ...base, areaId: undefined, birthDate: "2011-05-01" })).toEqual({ ok: false, error: "area_required" });
  });
  it("can't be added twice on one number, but a parent's number can also hold a student", () => {
    const student: Account = { role: "student", id: "s-1", name: "نور", phone: "0944333001" };
    const parent: Account = { role: "guardian", id: "g-1", name: "أم نور", phone: "0944333001" };
    expect(validateNewAccount({ ...base, birthDate: "2011-05-01", existing: [student] })).toEqual({ ok: false, error: "already_registered" });
    expect(validateNewAccount({ ...base, birthDate: "2011-05-01", existing: [parent] }).ok).toBe(true);
  });
});
