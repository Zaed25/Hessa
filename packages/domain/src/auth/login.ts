import { parseAmount } from "../shared/amount";
import { normalizeSyrianMobile } from "../invite/invite";
import { err, ok, type Result } from "../shared/result";
import { ageBandOf, type AgeBand, type StudentError } from "../student/policy";
import type { LocalDate } from "../time/damascus";

/*
 * Sign in with a mobile number and a one-time code (PRD H-F1, mockup G1). The server sends
 * the code by SMS and checks it; these rules only decide what the screens accept.
 */

export type LoginError = "phone_invalid" | "code_invalid" | "name_required" | "area_required" | "gender_required" | "adult_required" | "grade_required" | StudentError;

export const LOGIN_RULES = { codeLength: 6 } as const;

/** Six digits, in Arabic, Persian or Latin digits, spaces ignored. */
export function normalizeCode(text: string): Result<string, LoginError> {
  const digits = [...text].map((c) => (/[٠-٩۰-۹]/.test(c) ? String(parseAmount(c)) : c)).join("").replace(/\s/g, "");
  return new RegExp(`^\\d{${LOGIN_RULES.codeLength}}$`).test(digits) ? ok(digits) : err("code_invalid");
}

export function normalizeLoginPhone(text: string): Result<string, LoginError> {
  const phone = normalizeSyrianMobile(text);
  return phone.ok ? phone : err("phone_invalid");
}

/** A student of 13 or over has an account of their own (PRD §20). */
export type AccountRole = "guardian" | "teacher" | "student";

export interface Account {
  role: AccountRole;
  id: string;
  name: string;
  phone: string;
}

/** Every account already on this number: none means a new person, two means they pick. */
export function accountsForPhone(phone: string, accounts: Account[]): Account[] {
  return accounts.filter((a) => {
    const known = normalizeSyrianMobile(a.phone);
    return known.ok && known.value === phone;
  });
}

export interface NewAccount {
  role: AccountRole;
  name: string;
  /** Families pick their area so search starts near them; teachers set theirs in setup. */
  areaId?: string;
  /** Teachers only: shown as "أ." or "آنسة" and used by the search filter. */
  gender?: "male" | "female";
  /** Guardians and teachers say they are 18 or older. */
  adult?: boolean;
  /** Students only: the age band comes from it, never typed as a number (PRD §17.3, §20). */
  birthDate?: LocalDate;
  /** Students only: what search matches on. */
  gradeId?: string;
}

export type CheckedAccount = NewAccount & { ageBand?: AgeBand };

/** A student: name, area, grade, and a date of birth that makes them 13 or over. */
function validateStudent(input: NewAccount & { today: LocalDate }, name: string): Result<CheckedAccount, LoginError> {
  if (!input.areaId) return err("area_required");
  if (!input.gradeId) return err("grade_required");
  const band = ageBandOf({ birthDate: input.birthDate, today: input.today });
  if (!band.ok) return band;
  return ok({ role: "student", name, areaId: input.areaId, gradeId: input.gradeId, birthDate: input.birthDate, ageBand: band.value });
}

/** Checked when a new person finishes signing up. A role can't be added twice on one number. */
export function validateNewAccount(input: NewAccount & { existing: Account[]; today: LocalDate }): Result<CheckedAccount, LoginError | "already_registered"> {
  const name = input.name.trim();
  if (!name) return err("name_required");
  const taken = input.existing.some((a) => a.role === input.role);
  if (input.role === "student") {
    const student = validateStudent(input, name);
    return student.ok && taken ? err("already_registered") : student;
  }
  const adult = validateAdult(input, name);
  return adult.ok && taken ? err("already_registered") : adult;
}

/** A guardian (area) or a teacher (أستاذ/آنسة), who says they are 18 or older. */
function validateAdult(input: NewAccount, name: string): Result<CheckedAccount, LoginError> {
  if (input.role === "guardian" && !input.areaId) return err("area_required");
  if (input.role === "teacher" && !input.gender) return err("gender_required");
  if (input.adult !== true) return err("adult_required");
  return ok(input.role === "teacher" ? { role: "teacher", name, gender: input.gender, adult: true } : { role: "guardian", name, areaId: input.areaId, adult: true });
}
