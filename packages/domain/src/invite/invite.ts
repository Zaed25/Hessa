import { parseAmount } from "../shared/amount";
import { err, ok, type Result } from "../shared/result";

/*
 * Teacher first (PRD §19.4): the teacher adds a student they already teach, with the
 * guardian's mobile number, and shares a link. The guardian opens it and confirms the child.
 * Only the guardian's number is stored; a child's number is never asked for.
 */

export type InviteError = "name_required" | "grade_required" | "phone_invalid" | "phone_mismatch" | "already_joined";

/** Syrian mobile numbers as "09XXXXXXXX", from local or international forms, in any digits. */
export function normalizeSyrianMobile(text: string): Result<string, InviteError> {
  const digits = toAsciiDigits(text).replace(/\D/g, "");
  const local = digits.startsWith("00963") ? `0${digits.slice(5)}` : digits.startsWith("963") ? `0${digits.slice(3)}` : digits;
  return /^09\d{8}$/.test(local) ? ok(local) : err("phone_invalid");
}

function toAsciiDigits(text: string): string {
  // parseAmount already knows Arabic-Indic and Persian digits; reuse it one digit at a time.
  return [...text].map((c) => (/[٠-٩۰-۹]/.test(c) ? String(parseAmount(c)) : c)).join("");
}

export interface NewStudent {
  name: string;
  gradeId: string;
  guardianPhone: string;
}

/** Checked when the teacher saves "ضيف طالب". Returns the cleaned values. */
export function validateNewStudent(input: NewStudent): Result<NewStudent, InviteError> {
  const name = input.name.trim();
  if (!name) return err("name_required");
  if (!input.gradeId) return err("grade_required");
  const phone = normalizeSyrianMobile(input.guardianPhone);
  if (!phone.ok) return phone;
  return ok({ name, gradeId: input.gradeId, guardianPhone: phone.value });
}

/**
 * A guardian can claim the child only from the number the teacher typed, and only once.
 * The number check stands in for the SMS sign-in the server will do.
 */
export function canJoin(input: { invitePhone: string; guardianPhone: string; joined: boolean }): Result<true, InviteError> {
  if (input.joined) return err("already_joined");
  const a = normalizeSyrianMobile(input.invitePhone);
  const b = normalizeSyrianMobile(input.guardianPhone);
  if (!a.ok || !b.ok || a.value !== b.value) return err("phone_mismatch");
  return ok(true);
}
